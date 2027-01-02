import * as providers from "./_module.js";

/** Providers whose systems use "-" in their names. */
export const providerKeys = {
	"age-system": providers.ageSystemEstimationProvider,
	"band-of-blades": providers.bandOfBladesEstimationProvider,
	"blade-runner": providers.bladeRunnerEstimationProvider,
	"blades-in-the-dark": providers.bladesInTheDarkEstimationProvider,
	"cosmere-rpg": providers.cosmereRpgEstimationProvider,
	"cyberpunk-red-core": providers.cyberpunkRedCoreEstimationProvider,
	"custom-system-builder": providers.CustomSystemBuilderEstimationProvider,
	"draw-steel": providers.drawsteelEstimationProvider,
	"forbidden-lands": providers.forbiddenLandsEstimationProvider,
	"foundryvtt-reve-de-dragon": providers.reveDeDragonEstimationProvider,
	"scum-and-villainy": providers.scumAndVillainyEstimationProvider,
	"uesrpg-d100": providers.uesrpgEstimationProvider,
	"wrath-and-glory": providers.wrathAndGloryEstimationProvider,
	...Object.fromEntries(
		Object.entries(providers).map(([key, value]) => [
			key.replace(/EstimationProvider$/, ""),
			value,
		]),
	),
};
