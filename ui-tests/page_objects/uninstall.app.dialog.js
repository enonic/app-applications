/**
 * Created on 10.11.2026
 *
 * The 'Confirm uninstall' dialog (features/uninstall-applications/ui/UninstallApplicationsDialog),
 * opened by 'Uninstall' in the toolbar or the row menu. The applications about to go are listed as
 * the grid lists them (icon, display name, and the key where the grid has the description), in the
 * order of the pick. A virtual application carries a warn triangle at the end of its row, and adds
 * a checkbox between the body and the footer, outside the body's scroll: a box, a warn triangle
 * and a text (appConst.UNINSTALL_DIALOG.ACKNOWLEDGE_ONE / acknowledgeMany); the red button stays
 * disabled until it is ticked. The button reads 'Uninstall' for one application, 'Uninstall (5)'
 * for several (appConst.UNINSTALL_DIALOG.uninstallButtonLabel). The dialog closes as the uninstall
 * starts; the outcome is a toast per application.
 *
 * A modal portalled inside the section's shadow root, so every locator is CSS resolved through
 * SectionPage.
 */
const SectionPage = require('./section.page');
const appConst = require('../libs/app_const');

const DIALOG = "[data-component='UninstallApplicationsDialog'][data-state='open']";
const BODY = `${DIALOG} [data-component='ActionDialog.Body']`;
const FOOTER = `${DIALOG} [data-component='ActionDialog.Footer']`;
const VIRTUAL_MARK = "[data-component='UninstallApplicationsDialog.VirtualMark']";

const CSS = {
  container: DIALOG,
  title: `${DIALOG} [data-component='Dialog.Title']`,
  closeButton: `${DIALOG} [data-component='Dialog.DefaultClose']`,
  // One `li` per application, an ItemLabel each (the display name in the bold span, the key in the
  // small), and the warn triangle after it for a virtual one.
  targets: `${BODY} li`,
  targetDisplayNames: `${BODY} li [data-component='ItemLabel'] span.font-semibold`,
  targetKeys: `${BODY} li [data-component='ItemLabel'] small`,
  // The library's checkbox: its `data-component` lands on the hidden input. The text beside it is a
  // label of its own, tied to the box, so a click on it ticks the box.
  acknowledgeInput: `${DIALOG} input[data-component='UninstallApplicationsDialog.Acknowledge']`,
  acknowledgeLabel: `${DIALOG} label[data-component='UninstallApplicationsDialog.AcknowledgeLabel']`,
  // The kit's confirm action, red here; its label counts the pick, so it is not located by it.
  uninstallButton: `${FOOTER} [data-component='ActionDialog.Action']`,
  cancelButton: `${FOOTER} button[aria-label='Cancel']`,
};

class UninstallAppDialog extends SectionPage {
  constructor() {
    super(appConst.SECTION_ID.APPLICATIONS);
    this.css = CSS;
    this.dialogName = 'Uninstall dialog';
  }

  get container() {
    return this.css.container;
  }

  get uninstallButton() {
    return this.css.uninstallButton;
  }

  get cancelButton() {
    return this.css.cancelButton;
  }

  // Dialog

  async waitForDialogOpened(ms = appConst.TIMEOUT.MEDIUM) {
    try {
      await this.waitForElementDisplayed(this.css.container, ms);
      await this.waitForElementDisplayed(this.css.uninstallButton, ms);
    } catch (err) {
      await this.handleError(`${this.dialogName} was not opened`, 'err_uninstall_dialog', err);
    }
  }

  async waitForDialogClosed(ms = appConst.TIMEOUT.MEDIUM) {
    try {
      await this.waitForElementNotDisplayed(this.css.container, ms);
    } catch (err) {
      await this.handleError(`${this.dialogName} should be closed`, 'err_uninstall_dialog', err);
    }
  }

  isDialogDisplayed() {
    return this.isElementDisplayed(this.css.container);
  }

  // 'Confirm uninstall'
  async getTitle() {
    await this.waitForElementDisplayed(this.css.title);
    return await this.getText(this.css.title);
  }

  // Targets

  // Display names of the applications about to be uninstalled, in display order.
  async getTargetDisplayNames() {
    await this.waitForElementDisplayed(this.css.container);
    return await this.getTextInElements(this.css.targetDisplayNames);
  }

  // Keys of the applications about to be uninstalled, in display order.
  async getTargetKeys() {
    await this.waitForElementDisplayed(this.css.container);
    return await this.getTextInElements(this.css.targetKeys);
  }

  // Keys of the applications marked virtual, in display order: the row's key is read beside its
  // triangle, so that a spec can tell which applications are marked.
  async getVirtualTargetKeys() {
    await this.waitForElementDisplayed(this.css.container);
    const rows = await this.findElements(this.css.targets);
    const keys = [];
    for (const row of rows) {
      const mark = await row.$(VIRTUAL_MARK);
      if (await mark.isExisting()) {
        keys.push(await row.$("[data-component='ItemLabel'] small").getText());
      }
    }
    return keys;
  }

  // Acknowledgement (a virtual application among the picked)

  isAcknowledgeCheckboxDisplayed() {
    return this.isElementDisplayed(this.css.acknowledgeLabel);
  }

  // appConst.UNINSTALL_DIALOG.ACKNOWLEDGE_ONE / acknowledgeMany
  async getAcknowledgeText() {
    await this.waitForElementDisplayed(this.css.acknowledgeLabel);
    return await this.getText(this.css.acknowledgeLabel);
  }

  async isAcknowledged() {
    await this.waitForElementDisplayed(this.css.acknowledgeLabel);
    const input = await this.findElement(this.css.acknowledgeInput);
    return await input.isSelected();
  }

  async clickOnAcknowledgeCheckbox() {
    try {
      await this.waitForElementDisplayed(this.css.acknowledgeLabel);
      await this.clickOnElement(this.css.acknowledgeLabel);
    } catch (err) {
      await this.handleError(
        `${this.dialogName} - the acknowledge checkbox`,
        'err_uninstall_ack',
        err,
      );
    }
  }

  // Buttons

  async clickOnUninstallButton() {
    try {
      await this.waitForElementEnabled(this.css.uninstallButton);
      await this.clickOnElement(this.css.uninstallButton);
    } catch (err) {
      await this.handleError(`${this.dialogName} - Uninstall button`, 'err_uninstall_btn', err);
    }
  }

  // appConst.UNINSTALL_DIALOG.uninstallButtonLabel(count)
  async getUninstallButtonLabel() {
    await this.waitForElementDisplayed(this.css.uninstallButton);
    return await this.getText(this.css.uninstallButton);
  }

  waitForUninstallButtonEnabled(ms = appConst.TIMEOUT.MEDIUM) {
    return this.waitForElementEnabled(this.css.uninstallButton, ms);
  }

  waitForUninstallButtonDisabled(ms = appConst.TIMEOUT.MEDIUM) {
    return this.waitForElementDisabled(this.css.uninstallButton, ms);
  }

  isUninstallButtonEnabled() {
    return this.isElementEnabled(this.css.uninstallButton);
  }

  async clickOnCancelButton() {
    try {
      await this.waitForElementDisplayed(this.css.cancelButton);
      await this.clickOnElement(this.css.cancelButton);
    } catch (err) {
      await this.handleError(`${this.dialogName} - Cancel button`, 'err_uninstall_cancel', err);
    }
  }

  async clickOnCloseButton() {
    try {
      await this.waitForElementDisplayed(this.css.closeButton);
      await this.clickOnElement(this.css.closeButton);
    } catch (err) {
      await this.handleError(`${this.dialogName} - Close button`, 'err_uninstall_close', err);
    }
  }

  // Flows

  // Confirms the uninstall: ticks the acknowledgement when a virtual application asks for it, then
  // the red button; the dialog goes away.
  async confirmUninstall() {
    await this.waitForDialogOpened();
    if (await this.isAcknowledgeCheckboxDisplayed()) {
      await this.clickOnAcknowledgeCheckbox();
    }
    await this.clickOnUninstallButton();
    await this.waitForDialogClosed();
  }
}

module.exports = UninstallAppDialog;
