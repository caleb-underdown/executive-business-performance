const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const F=vm.runInNewContext(fs.readFileSync('dist/finance.js','utf8')+';Finance')
for (const [v,expected] of [[[3,-.5,2],1779126],[[4,-.5,2],1793679],[[3,.5,2],1822357],[[3,-.5,3],1770103]]) assert.equal(F.get(F.build(v),'fy','All').a.profit,expected)
