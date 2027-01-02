import EstimationProvider from "./templates/Base.js";

export default class pf1EstimationProvider extends EstimationProvider {
	addTemp = true;

	breakOnZeroMaxHP = "zero";

	estimations = [
		...this.estimations,
		{
			name: "Vehicles",
			estimates: [
				{ value: 0, label: _loc("healthEstimate.core.estimates.vehicles.0") },
				{ value: 20, label: _loc("healthEstimate.core.estimates.vehicles.1") },
				{ value: 40, label: _loc("healthEstimate.core.estimates.vehicles.2") },
				{ value: 60, label: _loc("healthEstimate.core.estimates.vehicles.3") },
				{ value: 80, label: _loc("healthEstimate.core.estimates.vehicles.4") },
				{ value: 100, label: _loc("healthEstimate.core.estimates.vehicles.5") },
			],
			actorTypes: ["vehicle"],
		},
		{
			name: _loc("PF1.Condition.staggered"),
			ignoreColor: true,
			estimates: [{ value: 100, label: _loc("PF1.Condition.staggered") }],
			statusEffects: ["staggered"],
		},
		{
			name: _loc("PF1.Condition.dying"),
			ignoreColor: true,
			estimates: [{ value: 100, label: _loc("PF1.Condition.dying") }],
			statusEffects: ["dying"],
		},
	];

	filteredTypes = ["haunt", "trap"];

	organicTypes = ["character", "npc"];

	vehicleConfig = true;

	vehicleTypes = ["vehicle"];

	fraction(token) {
		const { pc, npc } = game.settings.get("pf1", "healthConfig");
		const hp = token.actor.system.attributes.hp;
		let addTemp = 0;
		let addNonlethal = 0;

		if ((token.actor.type === "character" && pc.rules.useWoundsAndVigor)
			|| (token.actor.type === "npc" && npc.rules.useWoundsAndVigor)) {
			const vigor = token.actor.system.attributes.vigor;
			const wounds = token.actor.system.attributes.wounds;
			if (game.settings.get("healthEstimate", "core.addTemp")) {
				addTemp = vigor.temp;
			}
			return (vigor.value + wounds.value + addTemp) / (vigor.max + wounds.max);
		}
		if (game.settings.get("healthEstimate", "core.addTemp")) {
			addTemp = hp.temp;
		}
		if (game.settings.get("healthEstimate", "PF1.addNonlethal")) {
			addNonlethal = hp.nonlethal || 0;
		}
		return (hp.value - addNonlethal + addTemp) / hp.max;
	}

	get settings() {
		return {
			"PF1.addNonlethal": {
				type: Boolean,
				default: true,
			},
		};
	}
}
