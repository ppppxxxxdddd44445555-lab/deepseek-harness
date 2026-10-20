/** Build the ERP runtime from the maintained Host, Client and adapter modules. */
import {buildErp} from './source-build.mjs';
await buildErp();
console.log('Built ERP Host, Client and shared-data adapter from checkout source.');
