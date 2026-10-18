import Reports from './src/report-projection.cjs';

// DSH still owns model selection, tools, permissions and all Session writes.
export const inject = ['sessionProjections'];
export function apply(ctx) {
  ctx.sessionProjections.register(Reports.createReportProjection());
  ctx.inject(['localDataAccess','workspaceRegistry','sessions'],async scope=>{
    const {marketResults}=await import('@local/dsh-data-access/adapters');
    scope.effect(()=>scope.localDataAccess.register(marketResults(scope,Reports.KEY)),'market analysis: saved report reads');
  });
}
