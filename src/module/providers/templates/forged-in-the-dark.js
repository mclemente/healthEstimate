import EstimationProvider from "./Base.js";

export default class ForgedInTheDarkEstimationProvider extends EstimationProvider {
	/** @inheritdoc */
	fraction(token) {
		const hp = token.actor.system.harm;
		const harmValues = {
			light: 1,
			medium: 3,
			heavy: 9,
			deadly: 0,
		};
		let harmLevel = 0;
		for (let [key, value] of Object.entries(hp)) {
			for (let entry of Object.values(value)) {
				if (!entry.trim().length) continue;
				harmLevel += harmValues[key] ?? 0;
			}
		}
		return 1 - (harmLevel / 18);
	}
}
