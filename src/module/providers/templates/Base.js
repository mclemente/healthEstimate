
export default class EstimationProvider {
	/**
	 * Sets if the "Add Temporary Health" setting is enabled.
	 * @type {Boolean}
	 */
	addTemp = false;

	/**
	 * Sets the default value for the "Hide on tokens with 0 max HP" setting. Hidden if set to false.
	 * @type {false|String}
	 */
	breakOnZeroMaxHP = false;

	/**
	 * Default value of the Death State setting.
	 * @type {Boolean}
	 * */
	deathState = false;

	/**
	 * Default value of the Death State Name setting.
	 * @type {String}
	 */
	deathStateName = _loc("healthEstimate.core.deathStateName.default");

	/**
	 * Configuration for the Death Marker setting.
	 * @param {Boolean} config	Sets if the setting will be visible in the module's settings.
	 * @param {Boolean} default	Sets the setting's default value.
	 * @type {Object}
	 */
	deathMarker = {
		config: !CONFIG.statusEffects.dead,
		default: CONFIG.statusEffects.dead?.img || "icons/svg/skull.svg",
	};

	/**
	 * Default value of the Estimations setting.
	 * @type {{Array}}
	 */
	estimations = [
		{
			name: "",
			ignoreColor: false,
			// Doesn't need to be ordered, it gets sorted out when displayed and saved.
			estimates: [
				{ value: 0, label: _loc("healthEstimate.core.estimates.states.0") },
				{ value: 25, label: _loc("healthEstimate.core.estimates.states.1") },
				{ value: 50, label: _loc("healthEstimate.core.estimates.states.2") },
				{ value: 75, label: _loc("healthEstimate.core.estimates.states.3") },
				{ value: 99, label: _loc("healthEstimate.core.estimates.states.4") },
				{ value: 100, label: _loc("healthEstimate.core.estimates.states.5") },
			],
			actorTypes: [],
			statusEffects: [],
		},
	];

	/**
	 * Additional data fields for the Estimation setting.
	 * @type {{DataField}}
	 *
	 * @see dnd5eEstimationProvider
	 */
	extraEstimationFields;

	/**
	 * Actor types that are skipped.
	 * @type {string[]}
	 */
	filteredTypes = [];

	/**
	 * Actor types that should use the DeathStateName.
	 * This is to avoid vehicles being labeled as "Dead".
	 * @type {string[]}
	 */
	organicTypes = ["character", "pc", "monster", "mook", "npc", "familiar", "traveller", "animal"]; // There must be a better way

	/**
	 * Sets if the setting will be visible in the module's settings.
	 * @type {Boolean}
	 */
	vehicleConfig = false;

	/**
	 * List with actor types that are considered vehicles (e.g. Spacecraft, drone, etc).
	 * @type {string[]}
	 */
	vehicleTypes = ["vehicle"];

	/**
	 * Calculates the fraction of the current health divided by the maximum health.
	 * @param {TokenDocument} token
	 * @returns {Number}	Number between 0.0 and 1.0.
	 */
	fraction(token) {
		throw new Error("A subclass of the SystemProvider must implement the fraction method.");
	}

	/**
	 * System-specific logic for the refreshToken hook.
	 * @param {Token} token
	 * @param {Object} flags
	 *
	 * @see pf2eEstimationProvider
	 */
	refreshToken(token, flags) {}

	/**
	 * Returns a set of system-specific settings. All settings are registered as part of the healthEstimate module.
	 *
	 * Names and Hints are unnecessary if they are set as "systemname.setting.name" and "systemname.setting.hint".
	 *
	 * Scope is unnecessary if "world".
	 *
	 * Config is unnecessary if true.
	 * @returns {{string: {SettingConfig}}}
	 */
	get settings() {
		return {};
	}

	/**
	 * Is used on the breakCondition getter.
	 * @returns {String}
	 *
	 * @see alienrpgEstimationProvider
	 */
	isVehicle(token) {
		return this.vehicleTypes.join("','").includes(token.actor.type);
	}

	/**
	 * A set of conditionals written as a string that will stop the rendering of the estimate.
	 * @param {Token} token
	 * @returns {String}
	 *
	 * @see dnd5eEstimationProvider
	 * @see pf2eEstimationProvider
	 */
	breakCondition(token) {
		const breakOnZeroMaxHP = this.parent.settings.breakOnZeroMaxHP;

		if (this.vehicleConfig && this.isVehicle(token) && this.parent.settings.hideVehicleHP) return true;

		// "false" was the original value of "none" for when the setting was a Boolean
		if (this.breakOnZeroMaxHP && !["false", "none"].includes(breakOnZeroMaxHP)) {
			// "true" was the original value of 0 for when the setting was a Boolean
			if (breakOnZeroMaxHP === "zero" || breakOnZeroMaxHP === "true") return this.breakAttribute(token) === 0;
			if (breakOnZeroMaxHP === "one") return this.breakAttribute(token) === 1;
			if (breakOnZeroMaxHP === "zeroOrOne") return this.breakAttribute(token) <= 1;
		}

		return false;
	}

	breakAttribute(token) {
		return token.actor?.system?.attributes?.hp?.max;
	}

	/**
	 * Bespoke logic to filter valid estimations for the token.
	 * @param {Token} token
	 * @param {Object} estimation
	 * @returns {Boolean}
	 *
	 * @see HealthEstimate.getTokenEstimate
	 */
	getTokenEstimate(token, estimation) {
		const { actorTypes, statusEffects } = estimation;
		if (!actorTypes.size && !statusEffects.size) return false;
		if (actorTypes.size && !actorTypes.has(token.actor.type)) return false;
		if (statusEffects.size && !statusEffects.intersects(token.actor.statuses)) return false;

		return true;
	}

	/**
	 * This is for the big marker shown on defeated tokens (the skull marker by default).
	 * Only use this if your system doesn't add the marker as an effect.
	 * @returns {Boolean}
	 *
	 * @see swadeEstimationProvider
	 */
	tokenEffects(token) {
		return token.actor.statuses.has(CONFIG.specialStatusEffects.DEFEATED);
	}

	/**
	 * Validates if a given HP object is valid.
	 * @param {TokenDocument} token
	 * @param {{value: Number, max: Number, temp: Number?}} hp	The HP object.
	 * @param {String} hpPath	The HP Data Path.
	 */
	_checkValidHP(token, hp, hpPath) {
		if (hp === undefined || hp === null) {
			if (hpPath === "") {
				throw new Error(
					`The HP is undefined, try using the ${_loc(
						"healthEstimate.core.custom.FractionHP.name",
					)} setting.`,
				);
			} else {
				throw new Error(
					`The ${_loc(
						"healthEstimate.core.custom.FractionHP.name",
					)} setting ("${hpPath}") is wrong.`,
				);
			}
		} else if (hp.max === undefined) {
			throw new Error(
				`Token ${token.name}'s HP has no maximum value and the etimation can't be calculated without it.`,
			);
		}
	}
}
