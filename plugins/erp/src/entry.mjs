/** Keep the release workflow unless the shared mock bundle explicitly selects mock data. */
import Schema from '@deepseek-ai/schemastery';
import * as release from './index.js';
import * as mock from './shared-mock.js';
export const inject=release.inject;
export const storageSpec=release.storageSpec;
export const Config=Schema.intersect([release.Config,Schema.object({sharedMock:Schema.boolean().default(false)})]);
export async function apply(ctx,config){
 if(config.sharedMock)return ctx.inject(['localProductData'],bound=>mock.apply(bound));
 return release.apply(ctx,config);
}
