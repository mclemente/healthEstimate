
const { ApplicationV2, HandlebarsApplicationMixin } = foundry.applications.api;

export class HealthEstimateSettingsV2 extends HandlebarsApplicationMixin(ApplicationV2) {
	path = "core";

	static DEFAULT_OPTIONS = {
		classes: ["form", "healthEstimate"],
		position: {
			width: 560,
			height: "auto",
		},
		form: {
			handler: HealthEstimateSettingsV2.#onSubmit,
			closeOnSubmit: true,
		},
		tag: "form",
		window: {
			contentClasses: ["standard-form"],
		},
	};

	static PARTS = {
		footer: {
			template: "templates/generic/form-footer.hbs",
		},
	};

	_getButtons() {
		return [
			{ type: "submit", icon: "fa-solid fa-save", label: "SETTINGS.Save" },
			{ type: "reset", action: "reset", icon: "fa-solid fa-undo", label: "SETTINGS.Reset" },
		];
	}

	get title() {
		return `Health Estimate: ${_loc(this.options.window.title)}`;
	}

	prepSelection(key) {
		const path = `${this.path}.${key}`;
		const data = game.settings.settings.get(`healthEstimate.${path}`);
		const { name, hint } = data;
		const selected = game.settings.get("healthEstimate", path);
		const select = Object.entries(data.choices).map(([key, value]) => ({ key, value }));
		return { select, name, hint, selected };
	}

	prepSetting(key) {
		const path = `${this.path}.${key}`;
		const { name, hint } = game.settings.settings.get(`healthEstimate.${path}`);
		return {
			value: game.settings.get("healthEstimate", path),
			name,
			hint,
		};
	}

	async resetToDefault(key) {
		const path = `core.${key}`;
		const defaultValue = game.settings.settings.get(`healthEstimate.${path}`).default;
		await game.settings.set("healthEstimate", path, defaultValue);
	}

	/**
	 * Executes on form submission.
	 * @param {Event} event - The form submission event.
	 * @param {Object} formData - The form data.
	 */
	static async #onSubmit(event, form, formData) {
		const settings = foundry.utils.expandObject(formData.object);
		await Promise.all(Object.entries(settings).map(([key, value]) => game.settings.set("healthEstimate", `core.${key}`, value)));
	}

	async close(options = {}) {
		if (options.submitted) User.queryMany(game.users, "health-estimate-refreshTokens");
		await super.close(options);
	}
}
