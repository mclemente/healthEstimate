import EstimationProvider from "./templates/Base.js";

export default class yzecoriolisEstimationProvider extends EstimationProvider {
	breakOnZeroMaxHP = "zero";

	estimations = [
		...this.estimations,
		{
			name: "Ships",
			estimates: [
				{ value: 0, label: _loc("healthEstimate.core.estimates.vehicles.0") },
				{ value: 20, label: _loc("healthEstimate.core.estimates.vehicles.1") },
				{ value: 40, label: _loc("healthEstimate.core.estimates.vehicles.2") },
				{ value: 60, label: _loc("healthEstimate.core.estimates.vehicles.3") },
				{ value: 80, label: _loc("healthEstimate.core.estimates.vehicles.4") },
				{ value: 100, label: _loc("healthEstimate.core.estimates.vehicles.5") },
			],
			actorTypes: ["ship"],
		},
	];

	fraction(token) {
		const type = token.actor.type;
		let hp;
		if (type === "ship") {
			hp = token.actor.system.hullPoints;
		} else hp = token.actor.system.hitPoints;
		return hp.value / hp.max;
	}
}
