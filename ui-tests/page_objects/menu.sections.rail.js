/**
 * Created on 24.09.2026
 */
const Page = require('./page');
const appConst = require('../libs/app_const');

// Vertical rail on the left side of the Settings app: one link per section, labelled by the
// section's title (appConst.EXTENSIONS.*).
// Links are `<a href="#/<section>" aria-label="<Section>" data-section="<app>:<section>">`,
// the current one carries `data-status="active"` and `aria-current="page"`.
//
// The same list holds the shell's own `SectionRailHome` link, which is active while no section is
// shown. It is app-settings' to test: here a section link is always located by `data-section`, so
// that link is never taken for one.
const XPATH = {
  container: "//nav[@data-component='SectionRail']",
  sectionButtons: "//nav[@data-component='SectionRail']//ul//a[@data-section]",
  sectionButtonByLabel: (label) =>
    `//nav[@data-component='SectionRail']//ul//a[@data-section and @aria-label='${label}']`,
  // The title in the shell's app bar, above the section: nothing happens on a click there.
  appBarTitle: "//header[@data-component='AppBar']//h1",
  // The tooltip of a rail link, rendered by @enonic/ui outside the rail.
  tooltip: "//div[@data-component='Tooltip.Content']",
};

class MenuSectionsRail extends Page {
  async waitForLoaded(ms = appConst.TIMEOUT.MEDIUM) {
    try {
      await this.waitForElementDisplayed(XPATH.container, ms);
    } catch (err) {
      await this.handleError('Sections rail was not loaded', 'err_sections_rail', err);
    }
  }

  // Clicks on the section link, waits until that section becomes active and leaves the link: the
  // click focuses it, and a focused link shows its tooltip, which lies over the section's controls
  // next to the rail and takes the clicks meant for them. Its own hover keeps it open, so moving the
  // pointer is not enough: a click on the app bar's title moves the focus away as well.
  async clickOnSectionButton(label) {
    try {
      const selector = XPATH.sectionButtonByLabel(label);
      await this.waitForElementDisplayed(selector);
      await this.clickOnElement(selector);
      await this.waitForSectionActive(label);
      await this.clickOnElement(XPATH.appBarTitle);
      await this.waitForElementNotDisplayed(XPATH.tooltip);
    } catch (err) {
      await this.handleError(
        `Sections rail - failed to open the '${label}' section`,
        'err_rail_click_section',
        err,
      );
    }
  }

  // Waits until the link with the given label gets `data-status="active"`.
  async waitForSectionActive(label, ms = appConst.TIMEOUT.MEDIUM) {
    const selector = XPATH.sectionButtonByLabel(label);
    await this.getBrowser().waitUntil(
      async () => {
        const status = await this.getAttribute(selector, 'data-status');
        return status === 'active';
      },
      { timeout: ms, timeoutMsg: `Section '${label}' did not become active in ${ms} ms` },
    );
  }
}

module.exports = MenuSectionsRail;
