import admin from './uz/admin.json';
import auth from './uz/auth.json';
import brand from './uz/brand.json';
import cabinet from './uz/cabinet.json';
import commerce from './uz/commerce.json';
import common from './uz/common.json';
import maintenance from './uz/maintenance.json';
import miti from './uz/miti.json';
import office from './uz/office.json';
import phone from './uz/phone.json';
import shell from './uz/shell.json';
import shop from './uz/shop.json';
import site from './uz/site.json';
import store from './uz/store.json';
import telegram from './uz/telegram.json';
import ui from './uz/ui.json';
import validation from './uz/validation.json';

/** All uz translation sections merged into one dictionary. */
const dictionary: Record<string, unknown> = {
  ...admin,
  ...auth,
  ...brand,
  ...cabinet,
  ...commerce,
  ...common,
  ...maintenance,
  ...miti,
  ...office,
  ...phone,
  ...shell,
  ...shop,
  ...site,
  ...store,
  ...telegram,
  ...ui,
  ...validation,
};

export default dictionary;
