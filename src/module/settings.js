import * as forms from "./forms/_module.js";
import { addMenuSetting, addSetting, repositionTooltip } from "./utils.js";

const {
	ArrayField, BooleanField, NumberField, SchemaField, SetField, StringField
} = foundry.data.fields;

export const registerSettings = function () {
	game.settings.registerMenu("healthEstimate", "behaviorSettings", {
		name: "healthEstimate.core.menuSettings.behaviorSettings.plural",
		label: "healthEstimate.core.menuSettings.behaviorSettings.plural",
		icon: "fas fa-gear",
		type: forms.BehaviorSettings,
		restricted: true,
	});
	game.settings.registerMenu("healthEstimate", "estimationSettings", {
		name: "healthEstimate.core.estimationSettings.title",
		label: "healthEstimate.core.estimationSettings.title",
		icon: "fas fa-scale-balanced",
		type: forms.EstimationSettings,
		restricted: true,
	});
	game.settings.registerMenu("healthEstimate", "styleSettings", {
		name: "healthEstimate.core.menuSettings.styleSettings.plural",
		label: "healthEstimate.core.menuSettings.styleSettings.plural",
		icon: "fas fa-palette",
		type: forms.StyleSettings,
		restricted: true,
	});

	addSetting("display", {
		name: "healthEstimate.SETTINGS.display.name",
		hint: "healthEstimate.SETTINGS.display.hint",
		scope: "user",
		type: String,
		default: "default",
		choices: {
			default: "healthEstimate.SETTINGS.display.options.default",
			always: "healthEstimate.SETTINGS.display.options.always",
			nameplate: "healthEstimate.SETTINGS.display.options.nameplate",
			disabled: "healthEstimate.SETTINGS.display.options.disabled",
		},
		onChange: (value) => {
			game.healthEstimate.settings.display = value;
			if (["nameplate", "disabled"].includes(value)) game.healthEstimate.clearOverlays();
			else {
				canvas.scene?.tokens.forEach((token) => token.object.refresh());
				User.queryMany(game.users, "health-estimate-refreshTokens");
			}
		},
	});
	/* Settings for the main settings menu */
	addSetting("core.stateNames", {
		type: String,
		default: "",
		config: false,
	});

	const estimationFields = {
		name: new StringField({ label: "DOCUMENT.FIELDS.name.label", localize: true }),
		ignoreColor: new BooleanField({
			label: "healthEstimate.core.estimationSettings.ignoreColor.name",
			hint: "healthEstimate.core.estimationSettings.ignoreColor.hint",
			localize: true
		}),
		estimates: new ArrayField(
			new SchemaField({
				value: new NumberField({ required: true, min: 0, max: 100, nullable: false }),
				label: new StringField({ required: true })
			})
		),
		actorTypes: new SetField(new StringField({
			choices: Object.fromEntries(CONFIG.Actor.documentClass.TYPES
				.filter((t) => t !== "base" && !game.healthEstimate.provider.filteredTypes.includes(t))
				.map((t) => {
					let label = CONFIG.Actor.typeLabels[t];
					label = label && game.i18n.has(label) ? _loc(label) : t;
					return [t, label];
				})),
			validationError: "must be a value in Actor.TYPES",
		}), {
			label: "healthEstimate.core.estimationSettings.actorTypes",
			stacked: true
		}),
		statusEffects: new SetField(new StringField({
			choices: Object.fromEntries(
				Object.entries(CONFIG.statusEffects)
					.map(([key, data]) => {
						let label = CONFIG.statusEffects[key].name;
						if (game.i18n.has(label)) label = _loc(label);
						return [key, { ...data, label }];
					})),
			validationError: "must be a value in CONFIG.statusEffects",
		}), {
			label: "healthEstimate.core.estimationSettings.statusEffects",
			stacked: true
		})
	};
	if (game.healthEstimate.provider.extraEstimationFields) {
		Object.assign(estimationFields, game.healthEstimate.provider.extraEstimationFields);
	}
	addMenuSetting("core.estimations", {
		type: new ArrayField(
			new SchemaField(estimationFields),
			{
				empty: false,
				initial: game.healthEstimate.provider.estimations
			}
		),
		onChange: (value) => {
			game.healthEstimate.estimations = value;
			canvas.scene?.tokens.forEach((token) => token.object.refresh());
		},
	});
	addSetting("core.tooltipPosition", {
		config: !game.modules.get("elevation-module")?.active,
		type: String,
		default: "default",
		choices: {
			left: "healthEstimate.core.tooltipPosition.options.left",
			default: "healthEstimate.core.tooltipPosition.options.default",
			right: "healthEstimate.core.tooltipPosition.options.right",
		},
		onChange: (value) => {
			game.healthEstimate.tooltipPosition = value;
			canvas.tokens?.placeables.forEach((token) => repositionTooltip(token, true));
		},
	});

	addSetting("core.addTemp", {
		config: game.healthEstimate.provider.addTemp,
		type: Boolean,
		default: false,
	});
	const breakOnZeroMaxHP = game.healthEstimate.provider.breakOnZeroMaxHP;
	addSetting("core.breakOnZeroMaxHP", {
		config: breakOnZeroMaxHP !== false,
		type: new StringField({
			required: true, initial: breakOnZeroMaxHP || "none", choices: {
				none: "healthEstimate.core.breakOnZeroMaxHP.options.none",
				zero: "healthEstimate.core.breakOnZeroMaxHP.options.zero",
				one: "healthEstimate.core.breakOnZeroMaxHP.options.one",
				zeroOrOne: "healthEstimate.core.breakOnZeroMaxHP.options.zeroOrOne"
			}}),
		onChange: (value) => {
			game.healthEstimate.settings.breakOnZeroMaxHP = value;
		}
	});
	addSetting("core.hideVehicleHP", {
		name: "healthEstimate.PF2E.hideVehicleHP.name",
		hint: "healthEstimate.PF2E.hideVehicleHP.hint",
		config: game.healthEstimate.provider.vehicleConfig,
		type: Boolean,
		default: false,
	});

	/* Settings for the behavior menu */
	addMenuSetting("core.combatOnly", {
		type: Boolean,
		default: false,
		onChange: (value) => {
			game.healthEstimate.combatOnly = value;
		},
	});
	addMenuSetting("core.showDescription", {
		type: Number,
		default: 0,
		choices: {
			0: _loc("healthEstimate.core.showDescription.choices.all"),
			1: _loc("healthEstimate.core.showDescription.choices.GM"),
			2: _loc("healthEstimate.core.showDescription.choices.Players"),
		},
		onChange: (value) => {
			game.healthEstimate.settings.showDescription = value;
			if (!value) canvas.scene?.tokens.forEach((token) => token.object.refresh());
			else if (game.user.isGM === (value === 2)) game.healthEstimate.clearOverlays();
		},
	});
	addMenuSetting("core.showDescriptionTokenType", {
		type: Number,
		default: 0,
		choices: {
			0: _loc("healthEstimate.core.showDescription.choices.all"),
			1: _loc("healthEstimate.core.showDescription.choices.PC"),
			2: _loc("healthEstimate.core.showDescription.choices.NPC"),
		},
		onChange: (value) => {
			game.healthEstimate.settings.showDescriptionTokenType = value;
			if (!value) canvas.scene?.tokens.forEach((token) => token.object.refresh());
			else game.healthEstimate.clearOverlays();
		},
	});
	addMenuSetting("core.deathState", {
		hint: game.healthEstimate.provider.deathMarker.config
			? _loc("healthEstimate.core.deathState.hint1", {
				setting: _loc("healthEstimate.core.deathStateName.name"),
				setting2: _loc("healthEstimate.core.deathMarker.name"),
			})
			: _loc("healthEstimate.core.deathState.hint2", { setting: _loc("healthEstimate.core.deathStateName.name") }),
		type: Boolean,
		default: game.healthEstimate.provider.deathState,
		onChange: (value) => {
			game.healthEstimate.showDead = value;
		},
	});
	addMenuSetting("core.deathStateName", {
		type: String,
		default: game.healthEstimate.provider.deathStateName,
		onChange: (value) => {
			game.healthEstimate.deathStateName = value;
		},
	});
	addMenuSetting("core.NPCsJustDie", {
		type: Boolean,
		hint: _loc("healthEstimate.core.NPCsJustDie.hint", { setting: _loc("healthEstimate.core.deathStateName.name") }),
		default: true,
		onChange: (value) => {
			game.healthEstimate.NPCsJustDie = value;
		},
	});
	addMenuSetting("core.deathMarker", {
		type: String,
		default: game.healthEstimate.provider.deathMarker.default,
		onChange: (value) => {
			game.healthEstimate.deathMarker = value;
		},
	});

	/* Settings for the custom menu */
	addMenuSetting("core.menuSettings.useColor", {
		type: Boolean,
		default: true,
	});
	addMenuSetting("core.menuSettings.scaleToGridSize", {
		type: Boolean,
		default: false,
		onChange: (value) => {
			game.healthEstimate.scaleToGridSize = value;
		},
	});
	addMenuSetting("core.menuSettings.gridSize", {
		type: Number,
		default: 100,
		onChange: (value) => {
			game.healthEstimate.gridSize = value;
		},
	});
	addMenuSetting("core.menuSettings.scaleToTokenSize", {
		type: Boolean,
		default: true,
		onChange: (value) => {
			game.healthEstimate.scaleToTokenSize = value;
		},
	});
	addMenuSetting("core.menuSettings.scaleToZoom", {
		type: Boolean,
		default: false,
		onChange: (value) => {
			game.healthEstimate.scaleToZoom = value;
			const { onCanvasPan } = game.healthEstimate.constructor;
			if (value) Hooks.on("canvasPan", onCanvasPan.bind(game.healthEstimate));
			else Hooks.off("canvasPan", onCanvasPan.bind(game.healthEstimate));
		},
	});
	addMenuSetting("core.menuSettings.smoothGradient", {
		type: Boolean,
		default: true,
		onChange: (value) => {
			game.healthEstimate.smoothGradient = value;
		},
	});
	addMenuSetting("core.menuSettings.gradient", {
		type: Object,
		default: {
			colors: ["#FF0000", "#00FF00"],
			positions: [0, 1],
		},
	});
	addMenuSetting("core.menuSettings.mode", {
		type: String,
		default: "hsl",
		choices: {
			bez: "Bezier",
			rgb: "RGB",
			hsl: "HSL",
			lch: "LCH",
		},
	});
	addMenuSetting("core.menuSettings.deadColor", {
		type: String,
		default: "#990000",
	});
	addMenuSetting("core.menuSettings.outline", {
		type: String,
		default: "darken",
		choices: {
			darken: _loc("healthEstimate.core.menuSettings.outline.darken"),
			brighten: _loc("healthEstimate.core.menuSettings.outline.brighten"),
		},
		onChange: (s) => {
			const color = s === "darken" ? "black" : "white";
			canvas.tokens?.placeables
				.filter((token) => game.healthEstimate._cache[token.id])
				.forEach((token) => (game.healthEstimate._cache[token.id].style.dropShadowColor = color));
		},
	});
	addMenuSetting("core.menuSettings.outlineIntensity", {
		type: Number,
		default: 3,
	});
	addMenuSetting("core.menuSettings.position2", {
		type: String,
		default: "a",
		choices: {
			a: _loc("healthEstimate.core.menuSettings.position.top"),
			b: _loc("healthEstimate.core.menuSettings.position.middle"),
			c: _loc("healthEstimate.core.menuSettings.position.bottom"),
		},
		onChange: (value) => {
			game.healthEstimate.position = value;
		},
	});
	addMenuSetting("core.menuSettings.position", {
		type: Number,
		default: 0,
		onChange: (value) => {
			game.healthEstimate.height = value;
		},
	});

	const getFonts = () => {
		const fontSources = {
			...CONFIG.fontDefinitions,
			...game.settings.get("core", "fonts"),
		};
		const fonts = Object.keys(fontSources).reduce((acc, font) => {
			acc[font] = font;
			return acc;
		}, {});

		const defaultFont = CONFIG.canvasTextStyle.fontFamily;
		if (!(defaultFont in fonts)) {
			fonts[defaultFont] = defaultFont;
		}

		return fonts;
	};
	addMenuSetting("core.menuSettings.fontFamily", {
		name: _loc("EDITOR.Font.Title"),
		type: String,
		default: CONFIG.canvasTextStyle.fontFamily,
		choices: getFonts(),
		onChange: (value) => {
			game.healthEstimate.fontFamily = value;
			canvas.scene?.tokens.forEach((token) => {
				if (token.object.healthEstimate) {
					token.object.healthEstimate.style.fontFamily = value;
				}
			});
		},
	});
	addMenuSetting("core.menuSettings.fontSize", {
		type: Number,
		default: 24,
		onChange: (value) => {
			game.healthEstimate.fontSize = value;
			canvas.scene?.tokens.forEach((token) => {
				if (token.object.healthEstimate) {
					token.object.healthEstimate.style.fontSize = game.healthEstimate.scaledFontSize;
				}
			});
		},
	});

	/* Storage for important variables. All following settings are set and read programmatically and do not have associated UI */
	/* Default for variables.colors are pre-calculated with chroma.scale(['#F00','#0F0']).mode('hsl').colors(100)                 */
	/* Default for variables.outline are pre-calculated by running chroma(color).darken(3).hex() on each color in variables.colors   */
	const colors = chroma.scale(["#F00", "#0F0"]).mode("hsl").colors(100);
	const outline = colors.map((c) => chroma(c).darken(3).hex());
	addMenuSetting("core.variables.colors", {
		type: Array,
		default: colors,
		onChange: (value) => {
			game.healthEstimate.colors = value;
		},
	});
	addMenuSetting("core.variables.outline", {
		type: Array,
		default: outline,
		onChange: (value) => {
			game.healthEstimate.outline = value;
		},
	});
	addMenuSetting("core.variables.deadColor", {
		type: String,
		default: "#990000",
		onChange: (value) => {
			game.healthEstimate.deadColor = value;
		},
	});
	addMenuSetting("core.variables.deadOutline", {
		type: String,
		default: "#340000",
		onChange: (value) => {
			game.healthEstimate.deadOutline = value;
		},
	});
};
