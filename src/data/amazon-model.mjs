// USD billions, shares in billions. Keep the 24 Dec 2026 investment snapshot
// separate from operating income. Only the incremental notes get the lower weight.
export function amazonModel(antClose) {
  const held=1.936452353, converted=3.484128662;
  const assets=[
    {value:held*antClose, weight:.70},
    {value:(converted-held)*antClose, weight:.50},
    {value:50, weight:.70}
  ];
  const investments=assets.reduce((total,x)=>total+x.value*x.weight,0);
  const cases=[
    {aws:290, cloudMargin:.31, other:740, otherMargin:.06, pe:19, factor:.5},
    {aws:330, cloudMargin:.36, other:770, otherMargin:.08, pe:23, factor:1},
    {aws:360, cloudMargin:.39, other:790, otherMargin:.09, pe:27, factor:1.3}
  ].map(s=>{
    const revenue=s.aws+s.other;
    const ebit=s.aws*s.cloudMargin+s.other*s.otherMargin;
    return {...s, revenue, ebit, margin:ebit/revenue, value:investments*s.factor};
  });
  const [bear,base,bull]=cases;
  const args=s=>[s.revenue,s.pe,s.margin,s.value];
  return {
    method:'pe', assets, investments, cases,
    sales27:950, sales28:base.revenue, margin:base.margin, interest:6,
    tax:.21, shares28:11.1, consensusEPS27:10.70, consensusEPS28:14.54,
    low:args(bear), base:base.pe, high:args(bull)
  };
}
