import engine from 'store/src/store-engine';
import sessionStorage from 'store/storages/sessionStorage';
import cookieStorage from 'store/storages/cookieStorage';
import pluginDefaults from 'store/plugins/defaults';

const storages = [sessionStorage, cookieStorage];
const plugins = [pluginDefaults];
const storage = engine.createStore(storages, plugins);

export default storage;
