import admin from './kk/admin.json';
import auth from './kk/auth.json';
import brand from './kk/brand.json';
import cabinet from './kk/cabinet.json';
import commerce from './kk/commerce.json';
import common from './kk/common.json';
import maintenance from './kk/maintenance.json';
import office from './kk/office.json';
import phone from './kk/phone.json';
import shell from './kk/shell.json';
import shop from './kk/shop.json';
import site from './kk/site.json';
import store from './kk/store.json';
import ui from './kk/ui.json';
import validation from './kk/validation.json';

/** All kk translation sections merged into one dictionary. */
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
