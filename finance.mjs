export const annualFactor = frequency => ({monthly:12,quarterly:4,annual:1,one_time:0,per_unit:1,per_month_unit:12,percent_revenue:1}[frequency] ?? 1);
export const billedFactor = product => product.billing==='monthly subscription'?12:1;
export function defaults(){
 const c=(id,name,category,kind,amount,frequency,description,evidence='Illustrative',source='',benchmark=null,enabled=true,extra={})=>({id,name,category,kind,amount,frequency,description,evidence,source,benchmark,referenceAmount:amount,enabled,allocation:kind==='variable'?'p1':'business',assumptions:evidence==='Illustrative'?'Teaching assumption. Replace with supplier quotation or your own evidence.':description,custom:false,...extra});
 return {schema_version:1,revision:0,scenario:'Typical Operation',venture:{name:'BackSupport',concept:'Chair-specific lumbar support retrofits for existing school furniture.',target:'Schools and universities as proposed buyers; students as users.',value:'Explore improving everyday sitting comfort while keeping suitable existing chairs in use.',repository:'https://github.com/masonandrews-stack/creative-website',website:'https://masonandrews-stack.github.io/creative-website/'},products:[{id:'p1',name:'School-chair lumbar support retrofit',description:'Proposed removable support for a compatible existing school chair, subject to fit assessment and pilot validation.',price:39,quantity:1000,billing:'each',currency:'USD',features:['One removable support per compatible chair','Chair compatibility reviewed before a pilot'],addons:'None approved',volumeEvidence:'Illustrative annual unit sales; no orders or demand forecast',enabled:true}],expenses:[
 c('foam','Foam core','Manufacturing','variable',8,'per_unit','Estimated foam component per retrofit.'),
 c('cover','Removable cover','Manufacturing','variable',3,'per_unit','Proposed replaceable fabric cover.'),
 c('strap','Straps and attachment','Manufacturing','variable',1.5,'per_unit','Proposed fasteners; durability and chair compatibility untested.'),
 c('assembly','Assembly labor','Labor','variable',2.975,'per_unit','2025 Connecticut manufacturing production earnings benchmark $29.75/hour × assumed 0.10 hours per retrofit. Excludes payroll overhead.','Estimated','https://www.bls.gov/sae/tables/annual-average/table-3-average-hours-and-earnings-of-production-employees-on-manufacturing-payrolls-by-state.htm',2.975,true,{benchmarkNote:'Researched hourly benchmark; 6-minute assembly time is an untested assumption.'}),
 c('pack','Packaging','Logistics','variable',1,'per_unit','Box or bulk-pack allocation per retrofit.'),
 c('ship','Freight allocation','Logistics','variable',2,'per_unit','Assumed inbound and bulk outbound freight allocation; actual order size changes this.'),
 c('returns','Warranty / returns reserve','Quality','variable',0.5,'per_unit','Illustrative replacement reserve, not an observed failure rate.'),
 c('founder','Founder working compensation','Labor','fixed',500,'monthly','Assumed labor compensation expense; owner distributions would require different treatment.'),
 c('payroll','Payroll / contractor overhead reserve','Labor','fixed',50,'monthly','Illustrative labor overhead reserve, not a statutory tax calculation.'),
 c('storage','Storage / work area','Facilities','fixed',100,'monthly','Small shared space assumption; no commercial office or land purchase.'),
 c('insurance','Product / business insurance','Administration','fixed',100,'monthly','Obtain a quote covering institutional product use.'),
 c('marketing','Institutional sales and marketing','Sales','fixed',150,'monthly','Pilot outreach and sales collateral; spending does not guarantee demand.'),
 c('software','Design and administration software','Technology','fixed',25,'monthly','Illustrative low-cost software allowance.'),
 c('accounting','Bookkeeping / accounting','Administration','fixed',75,'monthly','Illustrative allowance; no professional quote supplied.'),
 c('travel','Pilot visits and travel','Sales','fixed',75,'monthly','Illustrative local travel budget.'),
 c('domain','Optional domain','Technology','fixed',20,'annual','Illustrative domain renewal; GitHub subdomain can be used at no domain-registration charge.'),
 c('hosting','GitHub Pages hosting','Technology','fixed',0,'annual','GitHub Free supports Pages for public repositories. Subject to service terms and limits.','Researched','https://docs.github.com/en/pages/getting-started-with-github-pages',0),
 c('quality','Ongoing quality checks','Quality','fixed',500,'annual','Illustrative periodic fit / material / durability checks; certification is not established.'),
 c('tools','Small tools maintenance','Manufacturing','fixed',200,'annual','Annual upkeep rather than a new capital purchase.'),
 c('cardrate','Optional domestic card processing','Payments','variable',2.9,'percent_revenue','Stripe standard US domestic-card percentage; disabled for an assumed invoice-led model.','Researched','https://stripe.com/pricing',2.9,false,{benchmarkNote:'2.9% of card revenue; excludes international and additional services.'}),
 c('cardflat','Optional card fixed fee','Payments','variable',0.3,'per_unit','Stripe $0.30 per successful domestic-card transaction. Assumes one unit per transaction when enabled; adjust for bulk orders.','Researched','https://stripe.com/pricing',0.3,false),
 c('prototype','Prototype development','Startup','startup',1000,'one_time','Initial sample development; separate from ongoing operating break-even.'),
 c('initialtest','Initial fit / materials testing','Startup','startup',2000,'one_time','Illustrative test budget. Compliance obligations and testing plan require confirmation.'),
 c('registration','Registration / initial legal review','Startup','startup',400,'one_time','Illustrative launch setup allowance; not a filing-fee quotation.'),
 c('samples','Pilot samples','Startup','startup',600,'one_time','Initial sample units; not included in expected paid sales.'),
 c('equipment','Reusable equipment','Startup','startup',800,'one_time','Capital cash requirement. Optional annual depreciation is separately controlled.', 'Illustrative','',null,true,{depreciationYears:0})
 ],evaluation:null,confirmed:null,justification:'',acknowledged:false,customScenarios:[]};
}
export function validate(s){
 if(!s||s.schema_version!==1||!Array.isArray(s.products)||!s.products.length||!Array.isArray(s.expenses))throw Error('This is not a valid laboratory configuration.');
 const ids=new Set();for(const p of s.products){if(!p.id||ids.has(p.id)||!Number.isFinite(p.price)||p.price<0||!Number.isFinite(p.quantity)||p.quantity<0)throw Error('Products need unique IDs and non-negative prices and volumes.');ids.add(p.id);}
 const costs=new Set();for(const e of s.expenses){if(!e.id||costs.has(e.id)||!Number.isFinite(e.amount)||e.amount<0||!['fixed','variable','startup'].includes(e.kind)||!['monthly','quarterly','annual','one_time','per_unit','per_month_unit','percent_revenue'].includes(e.frequency))throw Error('Expenses contain an invalid amount, classification, frequency, or ID.');costs.add(e.id);if(e.kind==='variable'&&e.allocation!=='all'&&!ids.has(e.allocation))throw Error('A variable expense references a missing product.');if(e.kind==='fixed'&&['per_unit','per_month_unit','percent_revenue','one_time'].includes(e.frequency))throw Error('Fixed expenses need a recurring frequency.');if(e.kind==='variable'&&!['per_unit','per_month_unit','percent_revenue'].includes(e.frequency))throw Error('Variable expenses need a per-unit or revenue frequency.');}
 return true;
}
export function calculate(s){
 validate(s);
 const expenses=s.expenses.filter(e=>e.enabled),ps=s.products.filter(p=>p.enabled!==false);
 const fixedCash=expenses.filter(e=>e.kind==='fixed').reduce((n,e)=>n+e.amount*annualFactor(e.frequency),0);
 const depreciation=expenses.filter(e=>e.kind==='startup'&&e.depreciationYears>0).reduce((n,e)=>n+e.amount/e.depreciationYears,0);
 const fixed=fixedCash+depreciation,startup=expenses.filter(e=>e.kind==='startup').reduce((n,e)=>n+e.amount,0);
 const products=ps.map(p=>{
  const effectivePrice=p.price*billedFactor(p);
  const variable=expenses.filter(e=>e.kind==='variable'&&(e.allocation===p.id||e.allocation==='all')).reduce((n,e)=>n+(e.frequency==='percent_revenue'?effectivePrice*e.amount/100:e.amount*annualFactor(e.frequency)),0);
  const cm=effectivePrice-variable,revenue=effectivePrice*p.quantity,variableTotal=variable*p.quantity,contribution=cm*p.quantity;
  return {...p,effectivePrice,variable,cm,revenue,variableTotal,contribution,cmRatio:effectivePrice>0?cm/effectivePrice:null};
 });
 const revenue=products.reduce((n,p)=>n+p.revenue,0),quantity=products.reduce((n,p)=>n+p.quantity,0),variableTotal=products.reduce((n,p)=>n+p.variableTotal,0),contribution=revenue-variableTotal,weightedCM=quantity>0?contribution/quantity:null;
 const breakEven=weightedCM!==null&&weightedCM>0?Math.ceil(fixed/weightedCM):null;
 for(const p of products){p.fixedAllocation=revenue>0?fixed*p.revenue/revenue:fixed/Math.max(products.length,1);p.allocatedProfit=p.contribution-p.fixedAllocation;p.breakEven=p.cm>0?Math.ceil(p.fixedAllocation/p.cm):null;}
 return {products,fixedCash,depreciation,fixed,startup,revenue,quantity,variableTotal,contribution,weightedCM,breakEven,profit:contribution-fixed,marginSafety:breakEven!==null?quantity-breakEven:null,marginSafetyRatio:quantity>0&&breakEven!==null?(quantity-breakEven)/quantity:null,lowerVolumeProfit:contribution*.8-fixed,higherVariableCostProfit:revenue-variableTotal*1.2-fixed};
}
export function comparableOffers(research,representative=true){return research.offers.filter(o=>o.comparable&&!o.is_add_on&&typeof o.price==='number'&&(!representative||o.representative));}
export function median(v){const a=[...v].sort((x,y)=>x-y),n=a.length;return n? n%2?a[(n-1)/2]:(a[n/2-1]+a[n/2])/2:null;}
export function quantile(v,q){const a=[...v].sort((x,y)=>x-y),p=(a.length-1)*q,i=Math.floor(p);return a[i]+(a[Math.min(i+1,a.length-1)]-a[i])*(p-i);}
export function position(price,research,tolerance=.15){
 const offers=comparableOffers(research),values=offers.map(o=>o.price),m=median(values),min=Math.min(...values),max=Math.max(...values);
 const groups={cheaper:[],comparable:[],more:[]};for(const o of offers)groups[o.price<price*(1-tolerance)?'cheaper':o.price>price*(1+tolerance)?'more':'comparable'].push({...o,difference:price-o.price});
 const label=price<min?'Below researched market':price>max?'Above researched market':price<quantile(values,1/3)?'Budget-oriented':price>quantile(values,2/3)?'Premium-oriented':'Near market middle';
 return {...groups,median:m,min,max,label,differenceMedian:price-m,percentMedian:m?price/m-1:null,inRange:price>=research.recommendation.low&&price<=research.recommendation.high};
}
export function evaluate(s,research,now=new Date()){
 const f=calculate(s),warnings=[],recommendations=[],uncertainties=[],strengths=[];
 const bad=f.products.filter(p=>p.cm<=0);if(bad.length)warnings.push('Non-positive contribution: '+bad.map(p=>p.name).join(', ')+'. Each additional sale cannot cover fixed costs.');
 if(f.quantity===0)warnings.push('No annual sales volume is modeled; break-even cannot be estimated from a sales mix.');
 if(f.profit<0)warnings.push('Modeled annual operating loss is '+Math.abs(f.profit).toFixed(2)+' USD.');
 if(f.marginSafetyRatio!==null&&f.marginSafetyRatio<.2)warnings.push('Margin of safety is below 20% under the assumed sales mix.');
 if(f.lowerVolumeProfit<0)warnings.push('A 20% volume reduction produces a modeled loss.');
 if(f.higherVariableCostProfit<0)warnings.push('A 20% variable-cost increase produces a modeled loss.');
 const active=s.expenses.filter(e=>e.enabled&&e.kind!=='startup'),estimated=active.filter(e=>!['Researched','Student-Entered'].includes(e.evidence));
 uncertainties.push(`${estimated.length} of ${active.length} active operating expense lines rely on estimated or illustrative amounts. Student-entered amounts also require supporting evidence.`);
 const missing=active.filter(e=>!e.source);uncertainties.push(`${missing.length} active operating costs have no independent source or supplier quotation.`);
 if(!active.some(e=>e.category==='Manufacturing'&&e.kind==='variable'))warnings.push('No active manufacturing variable expense is included. Confirm essential production costs.');
 uncertainties.push('Sales volumes are assumptions, not demand forecasts. Fit, durability, cleaning, product performance, and willingness to pay remain untested.');
 const age=Math.floor((now-new Date(research.research_date+'T00:00:00Z'))/86400000);if(age>90)warnings.push(`Competitor research is ${age} days old; refresh prices before a decision.`);
 const competitive=f.products.map(p=>({product_id:p.id,...position(p.price,research),comparableUnit:p.billing==='each'}));
 for(let i=0;i<f.products.length;i++){const p=f.products[i],c=competitive[i];if(!c.comparableUnit)uncertainties.push(p.name+': billing units differ from one-time cushions, so the competitor classification is not used as a valid comparison.');else if(!c.inRange)recommendations.push(`${p.name} is outside the exploratory $${research.recommendation.low}–$${research.recommendation.high} range. Explain its fit, procurement, and maintenance value before adopting a premium or discount.`);}
 if(f.profit>=0)strengths.push('Revenue covers the modeled ongoing costs at the assumed volumes.');
 if(!bad.length)strengths.push('Every active product has positive contribution under the selected assumptions.');
 recommendations.push('Replace foam, cover, freight and insurance placeholders with quotes. Validate school chair fit and cleaning before making product claims.');
 if(f.breakEven!==null)recommendations.push(`Compare the ${f.breakEven} annual break-even units at the assumed mix with named pilot prospects and procurement timing; no sales evidence establishes this volume.`);
 recommendations.push('Compare lifecycle cost with suitable institutional replacement quotes; the original 80% savings statement has not been validated.');
 const risk=bad.length||f.quantity===0?'Financially unsustainable under current assumptions':f.profit<0?'High modeled risk':warnings.length>0?'High modeled risk':estimated.length||missing.length?'Moderate modeled risk':'Lower modeled risk';
 return {revision:s.revision,evaluated_at:now.toISOString(),risk,financial:f,competitive,warnings,uncertainties,strengths,recommendations,criteria:'Unsustainable: any non-positive product contribution or zero sales mix. High: loss, margin of safety under 20%, a loss in either 20% stress test, missing manufacturing costs, or stale pricing. Moderate: financially positive but key assumptions lack evidence. Lower: none of these flags. Classification is not a probability of business failure.'};
}
export function confirm(s,research,statement,acknowledge,now=new Date()){
 if(!s.evaluation||s.evaluation.revision!==s.revision)throw Error('Evaluate the current inputs before confirming.');
 if(!statement||statement.trim().length<20)throw Error('Write at least 20 characters explaining your own pricing decision.');
 if(s.evaluation.warnings.length&&!acknowledge)throw Error('Acknowledge the listed warnings before confirming.');
 const snapshot=structuredClone({schema_version:1,snapshot_id:now.toISOString()+'-r'+s.revision,venture:s.venture,products:s.products,expenses:s.expenses,financial:calculate(s),evaluation:s.evaluation,student_statement:statement.trim(),confirmation:{status:'confirmed',confirmed_by:'student',confirmed_at:now.toISOString(),revision:s.revision,warnings_acknowledged:acknowledge?s.evaluation.warnings:[]},research_date:research.research_date,recommendation:research.recommendation,competitor_offers:research.offers,limitations:research.limitations});
 snapshot.customer_facing={venture_name:s.venture.name,website_repository:s.venture.repository,website_url:s.venture.website,products:s.products.filter(p=>p.enabled!==false).map(p=>({id:p.id,name:p.name,description:p.description,price:p.price,currency:p.currency,billing:p.billing,features:p.features,addons:p.addons})),status:'Concept-stage student venture. Pilot availability and chair compatibility require assessment.'};
 return snapshot;
}
