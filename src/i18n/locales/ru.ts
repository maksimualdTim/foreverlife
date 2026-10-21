import admin from './ru/admin.json';
import auth from './ru/auth.json';
import brand from './ru/brand.json';
import cabinet from './ru/cabinet.json';
import commerce from './ru/commerce.json';
import common from './ru/common.json';
import maintenance from './ru/maintenance.json';
import office from './ru/office.json';
import phone from './ru/phone.json';
import shell from './ru/shell.json';
import shop from './ru/shop.json';
import site from './ru/site.json';
import store from './ru/store.json';
import ui from './ru/ui.json';
import validation from './ru/validation.json';

/** All ru translation sections merged into one dictionary. */
const dictionary: Record<string, unknown> = {
  ...admin,
  ...auth,
  ...brand,
  ...cabinet,
  ...commerce,
  ...common,
  ...maintenance,
  ...office,
  ...phone,
  ...shell,
  ...shop,
  ...site,
  ...store,
  ...ui,
  ...validation,
};

export default dictionary;
