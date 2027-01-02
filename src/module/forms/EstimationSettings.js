import { HealthEstimateSettingsV2 } from "./templates/BaseV2.js";

const { createNumberInput, createTextInput } = foundry.applications.fields;

function createInput(field, { index, localize, value }) {
	const { name, options } = field;
	const groupConfig = { hidden: index === 0, localize, stacked: options?.stacked };
	const inputConfig = { name: `${index}.${name}`, value: value[name] };
	return field.toFormGroup(groupConfig, inputConfig);
}

export default class HealthEstimateEstimationSettings extends HealthEstimateSettingsV2 {
	constructor(object, options = {}) {
		super(object, options);
		this.estimations = foundry.utils.deepClone(game.settings.get("healthEstimate", "core.estimations"));
	}

	static DEFAULT_OPTIONS = {
		id: "health-estimate-estimation-form",
		actions: {
			addTable: HealthEstimateEstimationSettings.addTable,
			deleteTable: HealthEstimateEstimationSettings.deleteTable,
			duplicateTable: HealthEstimateEstimationSettings.duplicateTable,
			changePrio: HealthEstimateEstimationSettings.changePrio,
			addEstimation: HealthEstimateEstimationSettings.addEstimation,
			deleteEstimation: HealthEstimateEstimationSettings.deleteEstimation,
			reset: HealthEstimateEstimationSettings.reset,
		},
		position: {
			width: 780,
			height: 680,
		},
		form: {
			handler: HealthEstimateEstimationSettings.#onSubmit,
		},
		window: {
			icon: "fas fa-scale-balanced",
			contentClasses: ["standard-form", "healthEstimate", "estimationSettings"],
			title: "healthEstimate.core.estimationSettings.title",
			resizable: true,
		},
	};

	static PARTS = {
		tabs: { template: "templates/generic/tab-navigation.hbs" },
		form: { template: "./modules/healthEstimate/templates/EstimationSettings.hbs" },
		...HealthEstimateSettingsV2.PARTS,
	};

	_estimations;

	get estimations() {
		return this._estimations ??= foundry.utils.deepClone(game.settings.get("healthEstimate", "core.estimations"));
	}

	set estimations(value) {
		this._estimations = value;
	}

	tabGroups = {
		main: "0",
		...this.estimations.reduce((types, _, index) => {
			types[index] = "basics";
			return types;
		}, {}),
	};

	#prepareTabs() {
		return this.estimations.reduce((tabs, tabData, index) => {
			const active = this.tabGroups.main === String(index);
			tabs[index] = {
				id: index,
				group: "main",
				label: index === 0 ? _loc("healthEstimate.core.estimationSettings.default") : tabData.name,
				active,
				cssClass: active ? "active" : "",
				data: tabData,
			};
			return tabs;
		}, {});
	}

	_prepareContext(options) {
		return {
			tabs: this.#prepareTabs(),
			verticalTabs: true,
			fields: game.settings.settings.get("healthEstimate.core.estimations"),
			widget: this.#estimationWidget.bind(this),
			buttons: this._getButtons(),
		};
	}

	#estimationWidget(field, _groupConfig, inputConfig) {
		const div = document.createElement("div");
		const { index, value } = inputConfig;
		const extraKeys = Object.keys(game.healthEstimate.provider.extraEstimationFields ?? {});
		const { fields } = field.element;

		const estimatesTable = document.createElement("table");
		estimatesTable.className = "estimation-types";
		const tableHeader = document.createElement("tr");
		tableHeader.innerHTML = `
			<th>${_loc("healthEstimate.core.estimationSettings.estimate")}</th>
			<th>%</th>
			<th class="delete-cell"></th>
		`;
		estimatesTable.append(tableHeader);

		value.estimates.sort((a, b) => a.value - b.value).forEach((estimate, i) => {
			const row = document.createElement("tr");
			const labelCell = document.createElement("td");
			labelCell.append(
				createTextInput({
					name: `${index}.estimates.${i}.label`,
					value: estimate.label,
				}),
			);
			const valueCell = document.createElement("td");
			valueCell.append(
				createNumberInput({
					name: `${index}.estimates.${i}.value`,
					value: estimate.value,
					min: 0,
					max: 100,
				}),
			);

			const deleteTD = document.createElement("td");
			deleteTD.className = "delete-cell";
			deleteTD.innerHTML = `
				<a class="delete-button" data-action="deleteEstimation">
					<i class="fas fa-times" data-table="${index}" data-idx="${i}"></i>
				</a>
			`;

			row.append(labelCell, valueCell, deleteTD);
			estimatesTable.append(row);
		});
		const lastRow = document.createElement("tr");
		const labelCell = document.createElement("td");
		labelCell.dataset.action = "addCell";
		lastRow.innerHTML = `
			<td colspan="3" class="add-cell">
				<a data-action="addEstimation" data-idx="${index}">
					<i class="fas fa-plus"></i>
					${_loc("healthEstimate.core.estimationSettings.AddEstimate")}
				</a>
			</td>
		`;
		estimatesTable.append(lastRow);

		div.append(
			createInput(fields.name, inputConfig),
			estimatesTable,
			...["actorTypes", ...extraKeys, "statusEffects", "ignoreColor"].map((id) => createInput(fields[id], inputConfig)),
		);
		div.append(this.createEstimationButtons(index));
		return div;
	}

	createEstimationButtons(idx) {
		const container = document.createElement("div");
		container.classList.add("flexrow", "estimation-buttons");

		// Left button
		const leftBtn = document.createElement("button");
		leftBtn.type = "button";
		if (idx <= 1) {
			leftBtn.disabled = true;
		} else {
			leftBtn.dataset.tooltip = _loc("healthEstimate.core.estimationSettings.prioIncrease");
			leftBtn.dataset.action = "changePrio";
			leftBtn.dataset.prio = "increase";
			leftBtn.dataset.idx = idx;
		}
		const leftIcon = document.createElement("i");
		leftIcon.classList.add("far", "fa-chevron-up");
		leftBtn.appendChild(leftIcon);
		container.appendChild(leftBtn);

		for (const [action, icon, label, minIdx] of [
			["duplicateTable", "far fa-copy", "duplicateTable"],
			["deleteTable", "fas fa-trash", "deleteTable", 0],
		]) {
			const button = document.createElement("button");
			button.type = "button";
			button.dataset.action = action;
			button.dataset.idx = idx;
			if (idx <= minIdx) button.disabled = true;

			const buttonIcon = document.createElement("i");
			buttonIcon.className = icon;

			button.append(buttonIcon, " ", _loc(`healthEstimate.core.estimationSettings.${label}`));
			container.appendChild(button);
		}

		// Right button
		const rightBtn = document.createElement("button");
		rightBtn.type = "button";

		if (idx <= 0 || idx === this.estimations.length - 1) {
			rightBtn.disabled = true;
		} else {
			rightBtn.dataset.tooltip = _loc("healthEstimate.core.estimationSettings.prioDecrease");
			rightBtn.dataset.action = "changePrio";
			rightBtn.dataset.prio = "reduce";
			rightBtn.dataset.idx = idx;
		}
		const rightIcon = document.createElement("i");
		rightIcon.classList.add("far", "fa-chevron-down");
		rightBtn.appendChild(rightIcon);
		container.appendChild(rightBtn);

		return container;
	}

	_onRender(context, options) {
		const anchor = document.createElement("a");
		anchor.dataset.action = "addTable";
		anchor.dataset.tab = "";

		const icon = document.createElement("i");
		icon.className = "far fa-plus";

		const label = document.createElement("span");
		label.append(icon);
		label.innerText = _loc("healthEstimate.core.estimationSettings.addTable");

		anchor.append(label);

		this.element.querySelector(".sheet-tabs").append(anchor);

		// Handle all changes for estimations
		for (const element of this.element.querySelectorAll(".estimation-types input")) {
			element.addEventListener("change", async (event) => {
				event.preventDefault();
				const [table, _, estimateIndex, rule] = event.target?.name.split(".") ?? [];
				this.estimations[table].estimates[estimateIndex][rule] = event.target?.value;
			});
		}
	}

	static #onSubmit(event, form, formData) {
		const data = foundry.utils.expandObject(formData.object);
		const estimations = [];
		for (const key in data) {
			const { estimates, ...args } = data[key];
			const sortedEstimates = Object.keys(estimates)
				.sort((a, b) => estimates[a].value - estimates[b].value)
				.map((innerKey) => estimates[innerKey]);
			estimations.push({ estimates: sortedEstimates, ...args });
		}
		game.settings.set("healthEstimate", "core.estimations", estimations);
	}

	static addTable(event) {
		event.preventDefault();
		this.tabGroups.main = String(this.estimations.length);
		this.estimations.push({
			name: _loc("healthEstimate.core.estimationSettings.newTable"),
			estimates: [
				{
					label: _loc("healthEstimate.core.estimates.worst"),
					value: 0,
				},
				{
					label: _loc("healthEstimate.core.estimates.best"),
					value: 100,
				},
			],
		});
		this.render();
	}

	static deleteTable(event) {
		const { idx } = event.target.dataset ?? {};
		this.estimations.splice(Number(idx), 1);
		this.tabGroups.main = String(Number(idx) - 1);
		this.render();
	}

	static duplicateTable(event) {
		const idx = Number(event.target.dataset.idx);
		const duplicate = foundry.utils.deepClone(this.estimations[idx]);

		const label = duplicate.name || _loc("healthEstimate.core.estimationSettings.default");
		duplicate.name = `${label} ${_loc("healthEstimate.core.estimationSettings.copy")}`;
		this.estimations.splice(idx + 1, 0, duplicate);
		this.tabGroups.main = String(idx + 1);
		this.render();
	}

	static changePrio(event) {
		const prio = event.target?.dataset.prio === "increase" ? -1 : 1;
		const idx = Number(event.target?.dataset.idx);

		this.estimations.splice(idx + prio, 0, ...this.estimations.splice(idx, 1));
		this.tabGroups.main = String(Number(idx) - 1);
		this.render();
	}

	static addEstimation(event) {
		const idx = Number(event.target?.dataset.idx);
		this.estimations[idx].estimates.push({ label: _loc("healthEstimate.core.custom.label"), value: 100 });
		this.render();
	}

	static deleteEstimation(event) {
		const { table, idx } = event.target?.dataset ?? {};
		if (idx) this.estimations[table].estimates.splice(Number(idx), 1);
		this.render();
	}

	static async reset(event, form, formData) {
		this.estimations = foundry.utils.deepClone(game.settings.settings.get("healthEstimate.core.estimations").default);
		this.tabGroups.main = "0";
		this.render();
	}
}
