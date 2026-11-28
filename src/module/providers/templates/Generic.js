import EstimationProvider from "./Base.js";

export default class GenericEstimationProvider extends EstimationProvider {
	addTemp = true;

	fraction(token) {
		const FractionHP = game.settings.get("healthEstimate", "core.custom.FractionHP");
		const hpPath = FractionHP ? `actor.system.${FractionHP.replace(/^(actor\.)?(system\.)?/, "")}` : "";
		let hp;
		if (hpPath) {
			hp = foundry.utils.getProperty(token, hpPath);
		} else {
			const primaryTokenAttribute = game.system.primaryTokenAttribute;

			hp = primaryTokenAttribute
				? foundry.utils.getProperty(token, `actor.system.${primaryTokenAttribute}`)
				: token.actor.system?.attributes?.hp || token.actor.system?.hp;
		}
		let temp = 0;
		if (game.settings.get("healthEstimate", "core.addTemp")) temp = Number(hp?.temp) || 0;

		this._checkValidHP(token, hp, hpPath);
		const FractionMath = game.settings.get("healthEstimate", "core.custom.FractionMath");
		switch (FractionMath) {
			case 0:
				return Math.min((Number(hp.value) + temp) / Number(hp.max), 1);
			case 1:
			default:
				return (Number(hp.max) + temp - Number(hp.value)) / (Number(hp.max) + temp);
		}
	}

	get settings() {
		const { primaryTokenAttribute } = game.system;
		return {
			"core.custom.FractionHP": {
				type: String,
				default: primaryTokenAttribute || "",
			},
			"core.custom.FractionMath": {
				type: Number,
				default: 0,
				choices: {
					0: _loc("healthEstimate.core.custom.FractionMath.choices.0"),
					1: _loc("healthEstimate.core.custom.FractionMath.choices.1"),
				},
			},
		};
	}
}
