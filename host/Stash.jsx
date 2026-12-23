#target aftereffects
var CB=function(){var e="Stash2";var r="CompBuddy2";var t=null;function a(e){if(e===null||e===undefined)return"null";var r=typeof e;if(r==="number")return isFinite(e)?String(e):"null"
;if(r==="boolean")return e?"true":"false";if(r==="string")return n(e);if(e instanceof Array){var t=[];for(var o=0;o<e.length;o++)t.push(a(e[o]));return"["+t.join(",")+"]"}var i=[]
;for(var l in e)if(e.hasOwnProperty(l))i.push(n(l)+":"+a(e[l]));return"{"+i.join(",")+"}"}function n(e){e=String(e);var r='"';for(var t=0;t<e.length;t++){var a=e.charAt(t),n=e.charCodeAt(t)
;if(a==='"'||a==="\\")r+="\\"+a;else if(a==="\n")r+="\\n";else if(a==="\r")r+="\\r";else if(a==="\t")r+="\\t";else if(n<32)r+="\\u"+("0000"+n.toString(16)).slice(-4);else r+=a}return r+'"'}
function o(e){e=e||{};e.ok=true;return a(e)}function i(e){return a({"ok":false,"msg":String(e)})}function l(t){if(app.settings.haveSetting(e,t))return app.settings.getSetting(e,t)
;if(app.settings.haveSetting(r,t)){var a=app.settings.getSetting(r,t);try{app.settings.saveSetting(e,t,""+a)}catch(e){}return a}return""}function s(r,t){app.settings.saveSetting(e,r,""+t)}
function p(){return l("root")}function u(){var e=p();return e?new File(e+"/library.json"):null}function c(){var e={"categories":["General"],"templates":[]};var r=u();if(!r||!r.exists)return e;try{
r.open("r");var t=r.read();r.close();if(!t)return e;var a=eval("("+t+")");if(!a.categories)a.categories=["General"];if(!a.templates)a.templates=[];return a}catch(r){return e}}function f(e){var r=u()
;if(!r)return false;r.encoding="UTF-8";r.open("w");r.write(a(e));r.close();return true}function v(e){return String(e).replace(/[\\\/:\*\?"<>\|]/g,"_").replace(/\s+$/,"")}function d(){
var e=app.project.activeItem;return e instanceof CompItem?e:null}function h(){var e=app.project.selection;for(var r=0;r<e.length;r++)if(e[r]instanceof CompItem)return e[r];return d()}function m(e){
e=String(e).replace("#","");if(e.length===3)e=e.charAt(0)+e.charAt(0)+e.charAt(1)+e.charAt(1)+e.charAt(2)+e.charAt(2)
;var r=parseInt(e.substr(0,2),16)/255,t=parseInt(e.substr(2,2),16)/255,a=parseInt(e.substr(4,2),16)/255;if(isNaN(r))return[1,1,1];return[r,t,a]}function y(e){
var r=String(e).match(/(\d+):(\d+):(\d+)[,.](\d+)/);if(!r)return 0;return+r[1]*3600+ +r[2]*60+ +r[3]+ +r[4]/1e3}function g(e,r){if(!r)return;try{e.startTime=r.startTime;e.inPoint=r.inPoint
;e.outPoint=r.outPoint}catch(e){}}function P(e,r,t,a){try{var n=e.property("Transform").property("Anchor Point");var o=e.property("Transform").property("Position");var i=e.sourceRectAtTime(a,false)
;var l=[i.left+i.width*r,i.top+i.height*t];var s=n.value;var p=[100,100,100];try{p=e.property("Transform").property("Scale").value}catch(e){}var u=(l[0]-s[0])*p[0]/100,c=(l[1]-s[1])*p[1]/100
;n.setValue([l[0],l[1]]);var f=o.value;if(f.length===2)o.setValue([f[0]+u,f[1]+c]);else o.setValue([f[0]+u,f[1]+c,f[2]])}catch(e){}}function x(e){try{
return e.property("Source Text")!==null&&e.property("Source Text").value instanceof TextDocument}catch(e){return false}}function T(e,r){var t=function(r){for(var t=1;t<=e.numLayers;t++){
if(e.layer(t).name===r)return true}return false};if(!t(r))return r;var a=2;while(t(r+" "+a))a++;return r+" "+a}function A(e,r,t){var a=r.property("Source Text");var n=a.valueAtTime(e.time,false)
;var o=n.text;if(!o||o.length===0){alert("Text layer is empty.");return}var i=e.time;var l=S(e,r);var s;if(t==="letter"){s=E(r,o,i)}else if(t==="word"){s=w(r,o,i)}else if(t==="line"){s=b(r,o,i)}else{
s=D(r,o,t,i)}var p=C(r,s,t,i,l);for(var u=p.length-1;u>=0;u--){p[u].moveBefore(r)}r.enabled=false;r.shy=true;return p}function S(e,r){var t=e.layers.addNull();t.name=r.name+" - Controller"
;var a=["Anchor Point","Scale","Rotation","Opacity"];for(var n=0;n<a.length;n++){try{var o=r.property("Transform").property(a[n]);var i=t.property("Transform").property(a[n]);i.setValue(o.value)
}catch(e){}}var l=I(r);F(t,l[0],l[1]);t.inPoint=r.inPoint;t.outPoint=r.outPoint;t.moveBefore(r);return t}function E(e,r,t){var a=[];var n=e.duplicate();n.name="TEMP_MEASURE"
;var o=n.property("ADBE Text Properties");var i=o.property("ADBE Text Animators");var l=i.addProperty("ADBE Text Animator");l.name="Measurement Isolator"
;var s=l.property("ADBE Text Animator Properties");var p=s.addProperty("ADBE Text Scale 3D");p.setValue([0,0,100]);var u=l.property("ADBE Text Selectors");var c=u.addProperty("ADBE Text Selector")
;var f=c.property("ADBE Text Range Advanced");f.property("ADBE Text Range Units").setValue(2);f.property("ADBE Text Range Type2").setValue(2);f.property("ADBE Text Selector Mode").setValue(2)
;f.property("ADBE Text Selector Max Amount").setValue(100);var v=c.property("ADBE Text Index Start");var d=c.property("ADBE Text Index End");var h=c.property("ADBE Text Index Offset");v.setValue(0)
;d.setValue(1);var m=0;for(var y=0;y<r.length;y++){var g=r.charAt(y);if(g===" "||g==="\r"||g==="\n"){a.push({"text":g,"isSpace":true,"stringIndex":y})}else{h.setValue(m)
;var P=n.sourceRectAtTime(t,false);a.push({"text":g,"isSpace":false,"stringIndex":y,"left":P.left,"top":P.top,"width":P.width,"height":P.height,"centerX":P.left+P.width/2,"centerY":P.top+P.height/2})
;m++}}n.remove();return a}function w(e,r,t){var a=[];var n=[];var o="";for(var i=0;i<r.length;i++){var l=r.charAt(i);if(l===" "||l==="\r"||l==="\n"){if(o.length>0){n.push(o);o=""}}else{o+=l}}
if(o.length>0){n.push(o)}if(n.length===0)return a;var s=e.duplicate();s.name="TEMP_MEASURE";var p=s.property("ADBE Text Properties");var u=p.property("ADBE Text Animators")
;var c=u.addProperty("ADBE Text Animator");c.name="Measurement Isolator";var f=c.property("ADBE Text Animator Properties");var v=f.addProperty("ADBE Text Scale 3D");v.setValue([0,0,100])
;var d=c.property("ADBE Text Selectors");var h=d.addProperty("ADBE Text Selector");var m=h.property("ADBE Text Range Advanced");m.property("ADBE Text Range Units").setValue(2)
;m.property("ADBE Text Range Type2").setValue(3);m.property("ADBE Text Selector Mode").setValue(2);m.property("ADBE Text Selector Max Amount").setValue(100);var y=h.property("ADBE Text Index Start")
;var g=h.property("ADBE Text Index End");var P=h.property("ADBE Text Index Offset");y.setValue(0);g.setValue(1);for(var x=0;x<n.length;x++){P.setValue(x);var T=s.sourceRectAtTime(t,false);a.push({
"text":n[x],"left":T.left,"top":T.top,"width":T.width,"height":T.height,"centerX":T.left+T.width/2,"centerY":T.top+T.height/2})}s.remove();return a}function b(e,r,t){var a=[]
;var n=r.split(/\r\n|\r|\n/);var o=e.duplicate();o.name="TEMP_MEASURE";var i=o.property("ADBE Text Properties");var l=i.property("ADBE Text Animators");var s=l.addProperty("ADBE Text Animator")
;s.name="Measurement Isolator";var p=s.property("ADBE Text Animator Properties");var u=p.addProperty("ADBE Text Scale 3D");u.setValue([0,0,100]);var c=s.property("ADBE Text Selectors")
;var f=c.addProperty("ADBE Text Selector");var v=f.property("ADBE Text Range Advanced");v.property("ADBE Text Range Units").setValue(2);v.property("ADBE Text Range Type2").setValue(4)
;v.property("ADBE Text Selector Mode").setValue(2);v.property("ADBE Text Selector Max Amount").setValue(100);var d=f.property("ADBE Text Index Start");var h=f.property("ADBE Text Index End")
;var m=f.property("ADBE Text Index Offset");d.setValue(0);h.setValue(1);for(var y=0;y<n.length;y++){if(n[y].length>0){m.setValue(y);var g=o.sourceRectAtTime(t,false);a.push({"text":n[y],"left":g.left,
"top":g.top,"width":g.width,"height":g.height,"centerX":g.left+g.width/2,"centerY":g.top+g.height/2})}}o.remove();return a}function D(e,r,t,a){var n=[];var o=[];if(t==="sentence"){var i=r
;while(i.length>0){var l=i.match(/^(.*?[.!?]+[\s]*)/);if(l){o.push(l[1]);i=i.substring(l[1].length)}else{if(i.replace(/\s/g,"").length>0){o.push(i)}break}}}else if(t==="paragraph"){
var s=r.split(/\n\s*\n/);for(var p=0;p<s.length;p++){if(s[p].replace(/\s/g,"").length>0){o.push(s[p])}}}for(var u=0;u<o.length;u++){var c=e.duplicate();var f=c.property("Source Text");var v=f.value
;v.text=o[u];f.setValue(v);var d=c.sourceRectAtTime(a,false);n.push({"text":o[u],"left":d.left,"top":d.top,"width":d.width,"height":d.height,"centerX":d.left+d.width/2,"centerY":d.top+d.height/2})
;c.remove()}return n}function B(e){return e.replace(/^\s+|\s+$/g,"")}function C(e,r,t,a,n){var o=[];for(var i=0;i<r.length;i++){var l=r[i];if(t==="letter"&&l.isSpace)continue;var s=e.duplicate()
;var p=B(l.text.replace(/[\r\n]+/g," "));if(p.length>50){p=p.substring(0,47)+"..."}s.name=p||e.name+" - "+(i+1);var u=s.property("Source Text");var c=u.value;c.text=l.text;u.setValue(c)
;var f=s.sourceRectAtTime(a,false);s.property("Transform").property("Anchor Point").setValue([0,0]);s.parent=n;var v=f.left+f.width/2;var d=f.top+f.height/2;var h=l.centerX-v;var m=l.centerY-d
;F(s,h,m);s.opened=false;o.push(s)}return o}function F(e,r,t){var a=e.property("Transform");var n=a.property("Position");if(n.dimensionsSeparated){a.property("X Position").setValue(r)
;a.property("Y Position").setValue(t)}else{n.setValue([r,t])}}function I(e){var r=e.property("Transform");var t=r.property("Position");if(t.dimensionsSeparated){
return[r.property("X Position").value,r.property("Y Position").value]}else{return t.value}}function G(e,r,t){var a=null,n=null,o=[];for(var i=0;i<r.length;i++){var l=r[i]
;if(a===null||l.inPoint<a)a=l.inPoint;if(n===null||l.outPoint>n)n=l.outPoint;o.push(l.index)}o.sort(function(e,r){return e-r});var s=e.layers.precompose(o,t,true);var p=n-a;if(p>0){
for(var u=1;u<=s.numLayers;u++){try{s.layer(u).startTime=s.layer(u).startTime-a}catch(e){}}try{s.duration=p}catch(e){}for(var c=1;c<=e.numLayers;c++){if(e.layer(c).source===s){try{
e.layer(c).startTime=a}catch(e){}try{e.layer(c).inPoint=a;e.layer(c).outPoint=n}catch(e){}break}}}return s}function U(e,r){var t=e.sourceRectAtTime(r,false)
;var a=e.property("Transform").property("Anchor Point").value;var n=e.property("Transform").property("Position").value;var o=[100,100];try{o=e.property("Transform").property("Scale").value}catch(e){}
var i=o[0]/100,l=o[1]/100;var s=n[0]+(t.left-a[0])*i;var p=n[1]+(t.top-a[1])*l;var u=t.width*i,c=t.height*l;return{"left":s,"top":p,"width":u,"height":c,"right":s+u,"bottom":p+c,"cx":s+u/2,"cy":p+c/2,
"pos":n,"anchor":a,"sx":i,"sy":l,"rect":t,"layer":e}}function V(e,r){for(var t=1;t<=e.numProperties;t++){var a=e.property(t);if(a.propertyType===PropertyType.PROPERTY){if(a.numKeys>0){
var n=a.keyTime(1);if(r===null||n<r)r=n}}else{r=V(a,r)}}return r}function L(e,r){try{return e.index===r.index&&e.containingComp.id===r.containingComp.id}catch(e){return false}}function k(e,r,t){
for(var a=1;a<=e.numKeys;a++){try{r.setValueAtTime(e.keyTime(a)+t,e.keyValue(a))}catch(e){}}for(var n=1;n<=r.numKeys;n++){try{
r.setInterpolationTypeAtKey(n,e.keyInInterpolationType(n),e.keyOutInterpolationType(n))}catch(e){}try{if(e.isSpatial){r.setSpatialAutoBezierAtKey(n,e.keySpatialAutoBezier(n))
;r.setSpatialContinuousAtKey(n,e.keySpatialContinuous(n));r.setSpatialTangentsAtKey(n,e.keyInSpatialTangent(n),e.keyOutSpatialTangent(n));r.setRovingAtKey(n,e.keyRoving(n))}}catch(e){}try{
r.setTemporalContinuousAtKey(n,e.keyTemporalContinuous(n))}catch(e){}try{r.setTemporalAutoBezierAtKey(n,e.keyTemporalAutoBezier(n))}catch(e){}try{
r.setTemporalEaseAtKey(n,e.keyInTemporalEase(n),e.keyOutTemporalEase(n))}catch(e){}}}function N(e,r,t){try{if(e.expressionEnabled&&e.expression)r.expression=e.expression}catch(e){}if(e.numKeys>0){
if(r.canVaryOverTime)k(e,r,t)}else{try{r.setValue(e.value)}catch(e){}}}function M(e,r,t){for(var a=1;a<=e.numProperties;a++){var n=e.property(a),o=null;try{o=r.property(n.matchName)}catch(e){}if(!o){
try{o=r.property(a)}catch(e){}}if(!o)continue;if(n.propertyType===PropertyType.PROPERTY)N(n,o,t);else M(n,o,t)}}function R(e){var r=e;try{while(r&&r.parentProperty){
if(r.parentProperty.matchName==="ADBE Effect Parade")return r.propertyIndex;r=r.parentProperty}}catch(e){}return-1}function j(e,r,t,a){
var n=e.property("ADBE Effect Parade"),o=r.property("ADBE Effect Parade");for(var i=0;i<a.length;i++){var l=a[i];var s=n.property(l),p;try{p=o.addProperty(s.matchName)}catch(e){continue}try{
p.name=s.name}catch(e){}try{p.enabled=s.enabled}catch(e){}M(s,p,t)}}var O=[{"name":"None","value":0},{"name":"Red","value":1},{"name":"Yellow","value":2},{"name":"Aqua","value":3},{"name":"Green",
"value":9},{"name":"Blue","value":8},{"name":"Purple","value":10},{"name":"Orange","value":11},{"name":"Lavender","value":5},{"name":"Peach","value":6},{"name":"Sea Foam","value":7},{"name":"Pink",
"value":4},{"name":"Fuchsia","value":13},{"name":"Sandstone","value":15}];var _=["Text","Shape","Video","Image","Audio","Footage","Adjustment","Null","Precomp","Camera","Light","Other"];var K={
"Text":2,"Shape":8,"Video":9,"Image":10,"Audio":3,"Footage":9,"Adjustment":11,"Null":1,"Precomp":10,"Camera":3,"Light":5,"Other":0};function W(e){var r={},t;for(t in e){
if(e.hasOwnProperty(t))r[t]=e[t]}return r}function X(e){for(var r=0;r<O.length;r++){if(O[r].value===e)return true}return false}function Y(e){for(var r=0;r<_.length;r++){if(_[r]===e)return true}
return false}function z(e){for(var r=0;r<_.length;r++){var t=_[r];if(e[t]===undefined||e[t]===null||X(e[t])!==true){if(K[t]!==undefined&&K[t]!==null)e[t]=K[t];else e[t]=0}}}var q=W(K);z(q)
;function H(){try{var e=l("labelMap");if(!e)return;var r=eval("("+e+")");for(var t in r){if(r.hasOwnProperty(t))q[t]=r[t]}z(q)}catch(e){}}H();function J(e){var r="",t;try{
if(e.file!==null&&e.file!==undefined)r=e.file.name}catch(e){}if(r===""){try{
if(e.mainSource!==null&&e.mainSource!==undefined&&e.mainSource.file!==null&&e.mainSource.file!==undefined)r=e.mainSource.file.name}catch(e){}}t=r.lastIndexOf(".");if(t<0||t>=r.length-1)return""
;return r.substring(t+1).toLowerCase()}function Z(e){return e==="jpg"||e==="jpeg"||e==="png"||e==="gif"||e==="tif"||e==="tiff"||e==="bmp"||e==="psd"||e==="ai"||e==="eps"||e==="svg"||e==="webp"}
function Q(e){return e==="wav"||e==="mp3"||e==="aif"||e==="aiff"||e==="m4a"||e==="aac"||e==="ogg"||e==="flac"}function ee(e){
return e==="mp4"||e==="mov"||e==="avi"||e==="mkv"||e==="webm"||e==="mxf"||e==="m4v"||e==="mpg"||e==="mpeg"||e==="wmv"}function re(e){if(e===null||e===undefined)return"Other";try{
if(e.mainSource!==null&&e.mainSource!==undefined&&e.mainSource instanceof SolidSource)return"Other"}catch(e){}var r=J(e);if(r!==""){if(Q(r)===true)return"Audio";if(Z(r)===true)return"Image"
;if(ee(r)===true)return"Video"}try{if(e.hasAudio===true&&e.hasVideo!==true)return"Audio"}catch(e){}try{if(e.mainSource!==null&&e.mainSource!==undefined&&e.mainSource.isStill===true)return"Image"
}catch(e){}try{if(e.hasVideo===true)return"Video"}catch(e){}return"Footage"}function te(e){if(e===null||e===undefined)return"Other";if(e instanceof TextLayer)return"Text"
;if(e instanceof ShapeLayer)return"Shape";if(e instanceof CameraLayer)return"Camera";if(e instanceof LightLayer)return"Light";if(e.nullLayer===true)return"Null"
;if(e.adjustmentLayer===true)return"Adjustment";if(e.source!==null&&e.source!==undefined&&e.source instanceof CompItem)return"Precomp"
;if(e.source!==null&&e.source!==undefined&&e.source instanceof FootageItem)return re(e.source);return"Other"}function ae(e){var r=[];for(var t=0;t<e.length;t++)r.push(e[t]);r.sort(function(e,r){
if(e.inPoint===r.inPoint)return e.index-r.index;return e.inPoint-r.inPoint});return r}function ne(e,r){var t=String(e);while(t.length<r)t="0"+t;return t}function oe(e){var r=app.project
;for(var t=1;t<=r.numItems;t++){var a=r.item(t);if(a instanceof FolderItem&&a.name===e)return a}return r.items.addFolder(e)}return{"chooseRoot":function(){
var e=Folder.selectDialog("Select your Stash template folder");if(!e)return i("cancelled");s("root",e.fsName);var r=new Folder(e.fsName+"/_thumbs");if(!r.exists)r.create();if(!u().exists)f(c())
;return o({"root":e.fsName})},"getRoot":function(){return o({"root":p()})},"getLibrary":function(){var e=c();e.root=p();e.ok=true;return a(e)},"addCategory":function(e){e=v(e)
;if(!e)return i("Name cannot be empty.");if(!p())return i("Please set a template folder first.");var r=c(),t=false;for(var a=0;a<r.categories.length;a++)if(r.categories[a]===e)t=true
;if(!t)r.categories.push(e);var n=new Folder(p()+"/"+e);if(!n.exists)n.create();f(r);return o({"categories":r.categories})},"renameCategory":function(e,r){r=v(r)
;if(!r)return i("Name cannot be empty.");var t=p();if(!t)return i("Please set a template folder first.");var a=c();var n=false,l=false;for(var s=0;s<a.categories.length;s++){
if(a.categories[s]===e)n=true;if(a.categories[s]===r)l=true}if(!n)return i("Category not found.");if(l)return i("A category with that name already exists.");try{var u=new Folder(t+"/"+e)
;if(u.exists)u.rename(r)}catch(e){}for(var d=0;d<a.categories.length;d++)if(a.categories[d]===e)a.categories[d]=r;for(var h=0;h<a.templates.length;h++){if(a.templates[h].category===e){
a.templates[h].category=r;var m=String(a.templates[h].file).split("/");a.templates[h].file=r+"/"+m[m.length-1]}}f(a);return o({"categories":a.categories})},"deleteCategory":function(e){var r=p()
;if(!r)return i("Please set a template folder first.");if(e==="General")return i("The General category cannot be deleted.");var t=c(),a=false
;for(var n=0;n<t.categories.length;n++)if(t.categories[n]===e)a=true;if(!a)return i("Category not found.");var l=false;for(var s=0;s<t.categories.length;s++)if(t.categories[s]==="General")l=true
;if(!l)t.categories.push("General");var u=new Folder(r+"/General");if(!u.exists)u.create();var v=0;for(var d=0;d<t.templates.length;d++){var h=t.templates[d];if(h.category!==e)continue
;var m=String(h.file).split("/");var y=m[m.length-1];try{var g=new File(r+"/"+h.file);var P=new File(u.fsName+"/"+y);if(g.exists){g.copy(P.fsName);if(P.exists)g.remove()}}catch(e){}
h.category="General";h.file="General/"+y;v++}for(var x=t.categories.length-1;x>=0;x--)if(t.categories[x]===e)t.categories.splice(x,1);try{var T=new Folder(r+"/"+e);if(T.exists)T.remove()}catch(e){}
f(t);return o({"categories":t.categories,"moved":v})},"addComp":function(e){var r=p();if(!r)return i("Please set a template folder first.");var t=h();if(!t)return i("Please select a composition.")
;if(!app.project.file)return i("Please save your project first (Ctrl+S).");e=v(e||"General")||"General";var a=new Folder(r+"/"+e);if(!a.exists)a.create();var n=new Folder(r+"/_thumbs")
;if(!n.exists)n.create();var l=v(t.name),s=(new Date).getTime();var u=new File(a.fsName+"/"+l+".aep");var d=new File(n.fsName+"/"+l+"_"+s+".png");var m={"id":"t"+s,"name":t.name,"category":e,
"w":t.width,"h":t.height,"dur":Math.round(t.duration*10)/10,"fps":Math.round(t.frameRate*100)/100,"file":e+"/"+l+".aep","thumb":"_thumbs/"+d.name};try{t.saveFrameToPng(t.time,d)}catch(e){m.thumb=""}
var y=app.project.file;try{app.project.save();app.project.save(u);app.project.reduceProject([t]);app.project.save()}catch(e){try{if(y)app.open(y)}catch(e){}return i("Save failed: "+e.toString())}
app.open(y);var g=c(),P=false;for(var x=0;x<g.categories.length;x++)if(g.categories[x]===e)P=true;if(!P)g.categories.push(e);var T=-1
;for(var A=0;A<g.templates.length;A++)if(g.templates[A].file===m.file)T=A;if(T>=0)g.templates[T]=m;else g.templates.push(m);f(g);return o({"template":m})},"importTemplate":function(e,r){var t=p()
;if(!t)return i("no root");var a=new File(t+"/"+e);if(!a.exists)return i("Template file not found.");var n=d();var l=app.project.numItems;try{app.project.importFile(new ImportOptions(a))}catch(e){
return i(e.toString())}var s=null,u=null;for(var c=l+1;c<=app.project.numItems;c++){var f=app.project.item(c);if(f instanceof CompItem){if(!u)u=f;var v=0;try{v=f.usedIn.length}catch(e){}if(v===0){
if(r&&f.name===r){s=f;break}if(!s)s=f}}}if(!s)s=u;if(!n)return o({"placed":false});if(s){app.beginUndoGroup("Stash Import");n.layers.add(s);app.endUndoGroup();return o({"placed":true,"name":s.name})}
return o({"placed":false})},"renameTemplate":function(e,r){r=v(r);if(!r)return i("Name cannot be empty.");var t=p(),a=c(),n=-1;for(var l=0;l<a.templates.length;l++)if(a.templates[l].id===e)n=l
;if(n<0)return i("not found");var s=a.templates[n];var u=new File(t+"/"+s.file);var d=s.category+"/"+r+".aep";var h=new File(t+"/"+d);try{if(u.exists)u.rename(r+".aep")}catch(e){}s.name=r;s.file=d
;f(a);return o({})},"deleteTemplate":function(e){var r=p(),t=c(),a=-1;for(var n=0;n<t.templates.length;n++)if(t.templates[n].id===e)a=n;if(a<0)return i("not found");var l=t.templates[a];try{
var s=new File(r+"/"+l.file);if(s.exists)s.remove()}catch(e){}try{if(l.thumb){var u=new File(r+"/"+l.thumb);if(u.exists)u.remove()}}catch(e){}t.templates.splice(a,1);f(t);return o({})},
"anchorGrid":function(e,r){var t=d();if(!t)return i("Please open a composition first.");var a=t.selectedLayers;if(!a.length)return i("Please select one or more layers.")
;app.beginUndoGroup("Stash Anchor");for(var n=0;n<a.length;n++)P(a[n],e,r,t.time);app.endUndoGroup();return o({})},"createNull":function(){var e=d();if(!e)return i("Please open a composition first.")
;app.beginUndoGroup("Create Null");var r=e.selectedLayers.slice(0);var t=e.layers.addNull();try{P(t,.5,.5,e.time)}catch(e){}for(var a=0;a<r.length;a++){try{r[a].parent=t}catch(e){}}app.endUndoGroup()
;return o({"parented":r.length})},"createAdjustment":function(){var e=d();if(!e)return i("Please open a composition first.");app.beginUndoGroup("Adjustment")
;var r=e.selectedLayers.length?e.selectedLayers[0]:null;var t=e.layers.addSolid([1,1,1],"Adjustment Layer",e.width,e.height,1,e.duration);t.adjustmentLayer=true;g(t,r);app.endUndoGroup();return o({})
},"createSolid":function(){var e=d();if(!e)return i("Please open a composition first.");app.beginUndoGroup("Create Solid");e.layers.addSolid([1,1,1],"White Solid",e.width,e.height,e.pixelAspect)
;app.endUndoGroup();return o({})},"createCamera":function(){var e=d();if(!e)return i("Please open a composition first.");app.beginUndoGroup("Create Camera + Controller");try{var r=e.layers.addNull()
;r.name=T(e,"CameraController");r.threeDLayer=true;r.property("Transform").property("Position").setValue([e.width/2,e.height/2,0]);var t=e.layers.addCamera("Camera 1",[e.width/2,e.height/2])
;var a=t.property("Transform").property("Position").value;var n=a.length>2?a[2]:-2666.7;t.property("Transform").property("Position").setValue([e.width/2,e.height/2,n])
;t.property("Transform").property("Point of Interest").setValue([e.width/2,e.height/2,0]);t.parent=r;r.moveToBeginning()}catch(e){app.endUndoGroup();return i(e.toString())}app.endUndoGroup()
;return o({})},"alignStarts":function(){var e=d();if(!e)return i("Please open a composition first.");var r=e.selectedLayers;if(r.length<2)return i("Please select at least 2 layers.")
;var t=r[0].startTime;for(var a=1;a<r.length;a++)if(r[a].startTime<t)t=r[a].startTime;app.beginUndoGroup("Reset Stagger");for(var n=0;n<r.length;n++){try{r[n].startTime=t}catch(e){}}app.endUndoGroup()
;return o({})},"timeOffset":function(e,r,t){var a=d();if(!a)return i("Please open a composition first.");var n=a.selectedLayers;if(n.length<2)return i("Please select at least 2 layers.")
;r=parseFloat(r);if(isNaN(r))r=5;t=parseInt(t);if(isNaN(t)||t<1)t=1;var l=a.frameDuration;n.sort(function(e,r){return e.index-r.index});var s=n.length,p=Math.ceil(s/t),u=(p-1)/2
;app.beginUndoGroup("Time Offset");for(var c=0;c<s;c++){var f=Math.floor(c/t),v
;if(e==="down")v=f;else if(e==="up")v=p-1-f;else if(e==="center")v=Math.abs(f-u);else if(e==="reverse")v=u-Math.abs(f-u)+0;else if(e==="random")v=Math.random()*(p-1);else v=f;try{
n[c].startTime=n[c].startTime+v*r*l}catch(e){}}app.endUndoGroup();return o({})},"precomp":function(){var e=d();if(!e)return i("Please open a composition first.");var r=e.selectedLayers
;if(!r.length)return i("Please select one or more layers.");app.beginUndoGroup("PreComp");try{G(e,r,"Precomp "+(new Date).getTime()%1e4)}catch(e){app.endUndoGroup();return i(e.toString())}
app.endUndoGroup();return o({})},"multiPrecomp":function(e,r){var t=d();if(!t)return i("Please open a composition first.");var a=t.selectedLayers
;if(!a.length)return i("Please select one or more layers.");e=parseInt(e);if(isNaN(e)||e<1)e=2;r=v(r||"Group")||"Group";var n=[];for(var l=0;l<a.length;l++)n.push(a[l].index);n.sort(function(e,r){
return e-r});var s=[],p=[];for(var u=0;u<n.length;u++){p.push(n[u]);if(p.length===e){s.push(p);p=[]}}if(p.length)s.push(p);app.beginUndoGroup("Multi PreComp");var c=0;for(var f=s.length-1;f>=0;f--){
var h=[];for(var m=0;m<s[f].length;m++){try{h.push(t.layer(s[f][m]))}catch(e){}}if(h.length){try{G(t,h,r+"_"+(f+1));c++}catch(e){}}}app.endUndoGroup();return o({"count":c})},"decomp":function(){
var e=d();if(!e)return i("Please open a composition first.");var r=e.selectedLayers;if(!r.length)return i("Please select one or more precomp layers.");var t=[];for(var a=0;a<r.length;a++){var n=r[a]
;if(n.source&&n.source instanceof CompItem)t.push(n)}if(!t.length)return i("No precomp layers found in the selection.");t.sort(function(e,r){return r.index-e.index});var l=0,s=r.length-t.length,p=""
;app.beginUndoGroup("Decomp");for(var u=0;u<t.length;u++){var c=t[u];var f=c.source;var v=c.startTime;try{for(var h=1;h<=f.numLayers;h++){var m=f.layer(h);var y=m.startTime,g=m.inPoint,P=m.outPoint
;var x=m.name;var T="__STASH_DECOMP__"+h+"_"+(new Date).getTime()+"_"+Math.floor(Math.random()*1e6);try{m.name=T}catch(e){}var A=e.numLayers;m.copyToComp(e);try{m.name=x}catch(e){}
if(e.numLayers<=A)continue;var S=null;for(var E=1;E<=e.numLayers;E++){if(e.layer(E).name===T){S=e.layer(E);break}}if(!S)continue;try{S.name=x}catch(e){}try{S.startTime=y+v}catch(e){}try{S.inPoint=g+v
}catch(e){}try{S.outPoint=P+v}catch(e){}try{S.moveBefore(c)}catch(e){}}c.remove();l++}catch(e){p=e.toString()}}app.endUndoGroup();if(!l)return i("Decomp fail: "+(p||"unknown"));return o({"count":l,
"skipped":s})},"independent":function(){var e=d();if(!e)return i("Please open an active composition first.");var r=e.selectedLayers;if(r.length!==1)return i("Please select one precomp layer.")
;var t=r[0];if(!(t.source&&t.source instanceof CompItem))return i("Please select a precomp layer.");app.beginUndoGroup("Independent");try{var a=t.source.duplicate();a.name=t.source.name+" (Indep)"
;var n=e.layers.add(a);try{n.startTime=t.startTime;n.inPoint=t.inPoint;n.outPoint=t.outPoint;n.moveBefore(t)}catch(e){}}catch(e){app.endUndoGroup();return i(e.toString())}app.endUndoGroup()
;return o({})},"importSRT":function(e,r,t,a){var n=d();if(!n)return i("Please open a composition first.");var l=File.openDialog("Select .srt file","Subtitle:*.srt");if(!l)return i("cancelled")
;l.open("r");var s=l.read();l.close();s=s.replace(/\r/g,"");var p=s.split(/\n\s*\n/);e=parseFloat(e)||60;t=parseFloat(t);if(isNaN(t))t=4;var u=m(r||"#ffffff");app.beginUndoGroup("Auto Captions")
;var c=0;for(var f=0;f<p.length;f++){var v=p[f].split("\n");var h=-1;for(var g=0;g<v.length;g++)if(v[g].indexOf("--\x3e")>=0){h=g;break}if(h<0)continue;var P=v[h].split("--\x3e")
;var x=y(P[0]),T=y(P[1]);var A=[];for(var S=h+1;S<v.length;S++)A.push(v[S]);var E=A.join("\r");if(!E.replace(/\s/g,""))continue;try{var w=n.layers.addText(E);var b=w.property("Source Text").value
;b.resetCharStyle();b.fontSize=e;b.fillColor=u;b.applyFill=true;if(a){try{b.font=a}catch(e){}}if(t>0){b.applyStroke=true;b.strokeColor=[0,0,0];b.strokeWidth=t;b.strokeOverFill=false}
b.justification=ParagraphJustification.CENTER_JUSTIFY;w.property("Source Text").setValue(b);w.property("Transform").property("Position").setValue([n.width/2,n.height*.85]);w.startTime=0;w.inPoint=x
;w.outPoint=T;c++}catch(e){}}app.endUndoGroup();return o({"count":c})},"organize":function(){var e=app.project;app.beginUndoGroup("Organize Files");var r=[]
;for(var t=1;t<=e.numItems;t++)r.push(e.item(t));var a=null,n=null,i=null,l=null,s=null,p=0;for(var u=0;u<r.length;u++){try{var c=r[u];if(c instanceof FolderItem)continue;if(c instanceof CompItem){
if(!a)a=oe("Comps");c.parentFolder=a;p++;continue}if(c instanceof FootageItem){var f=c.mainSource;if(f instanceof SolidSource){if(!n)n=oe("Solids");c.parentFolder=n;p++}else if(f.isStill){
if(!s)s=oe("Images");c.parentFolder=s;p++}else if(c.hasVideo){if(!l)l=oe("Video");c.parentFolder=l;p++}else if(c.hasAudio){if(!i)i=oe("Audio");c.parentFolder=i;p++}}}catch(e){}}app.endUndoGroup()
;return o({"moved":p})},"purge":function(){try{app.purge(PurgeTarget.ALL_CACHES);return o({})}catch(e){return i(e.toString())}},"textExplode":function(e){var r=d()
;if(!r)return i("Please open a composition first.");var t=r.selectedLayers,a=null;for(var n=0;n<t.length;n++)if(x(t[n])){a=t[n];break}if(!a)return i("Please select a text layer.");var l={
"chars":"letter","words":"word","lines":"line","letter":"letter","word":"word","line":"line","sentence":"sentence","paragraph":"paragraph"};var s=l[e]||"letter";var p="";try{
p=a.property("Source Text").valueAtTime(r.time,false).text}catch(e){}if(!p||!p.length)return i("Text layer is empty.");app.beginUndoGroup("Text Exploder");var u=0,c=null;try{var f=A(r,a,s)
;u=f?f.length:0}catch(e){c=e}try{for(var v=r.numLayers;v>=1;v--){if(r.layer(v).name==="TEMP_MEASURE")r.layer(v).remove()}}catch(e){}app.endUndoGroup();if(c)return i(c.toString());return o({"count":u})
},"chooseIconFolder":function(){var e=Folder.selectDialog("Select your icon folder");if(!e)return i("cancelled");s("iconFolder",e.fsName);return o({"path":e.fsName})},"listIcons":function(){
var e=l("iconFolder");if(!e)return a({"ok":true,"folder":"","icons":[]});var r=new Folder(e);if(!r.exists)return a({"ok":true,"folder":e,"icons":[]});var t=r.getFiles(function(e){
return e instanceof File&&/\.(png|jpg|jpeg|svg|gif)$/i.test(e.name)});var n=[];for(var o=0;o<t.length;o++)n.push({"name":decodeURI(t[o].name),"path":t[o].fsName});return a({"ok":true,"folder":e,
"icons":n})},"importIcon":function(e){var r=new File(e);if(!r.exists)return i("File not found.");var t;try{t=app.project.importFile(new ImportOptions(r))}catch(e){return i(e.toString())}var a=d()
;if(a){app.beginUndoGroup("Import Icon");var n=a.layers.add(t);try{n.property("Transform").property("Position").setValue([a.width/2,a.height/2])}catch(e){}app.endUndoGroup()}return o({"name":r.name})
},"choosePresetFolder":function(){var e=Folder.selectDialog("Select your presets (.ffx) folder");if(!e)return i("cancelled");s("presetFolder",e.fsName);return o({"path":e.fsName})},
"listPresets":function(){var e=l("presetFolder");if(!e)return a({"ok":true,"folder":"","presets":[]});var r=new Folder(e);if(!r.exists)return a({"ok":true,"folder":e,"presets":[]})
;var t=r.getFiles(function(e){return e instanceof File&&/\.ffx$/i.test(e.name)});var n=[];for(var o=0;o<t.length;o++)n.push({"name":decodeURI(t[o].name).replace(/\.ffx$/i,""),"path":t[o].fsName})
;return a({"ok":true,"folder":e,"presets":n})},"applyPreset":function(e){var r=d();if(!r)return i("Please open a composition first.");var t=r.selectedLayers
;if(!t.length)return i("Please select one or more layers.");var a=new File(e);if(!a.exists)return i("Preset file not found.");app.beginUndoGroup("Apply Preset");for(var n=0;n<t.length;n++){try{
t[n].applyPreset(a)}catch(e){}}app.endUndoGroup();return o({})},"align":function(e,r){var t=d();if(!t)return i("Please open a composition first.");var a=t.selectedLayers
;if(!a.length)return i("Please select one or more layers.");var n=t.time,l=[];for(var s=0;s<a.length;s++){try{l.push(U(a[s],n))}catch(e){}}if(!l.length)return i("Alignment failed.");var p;if(r)p={
"left":0,"top":0,"right":t.width,"bottom":t.height,"cx":t.width/2,"cy":t.height/2};else{var u=l[0].left,c=l[0].top,f=l[0].right,v=l[0].bottom;for(var h=1;h<l.length;h++){u=Math.min(u,l[h].left)
;c=Math.min(c,l[h].top);f=Math.max(f,l[h].right);v=Math.max(v,l[h].bottom)}p={"left":u,"top":c,"right":f,"bottom":v,"cx":(u+f)/2,"cy":(c+v)/2}}app.beginUndoGroup("Align "+e);var m=0
;for(var y=0;y<l.length;y++){try{var g=l[y],P=g.pos.slice(0);if(e==="left")P[0]=p.left+(g.anchor[0]-g.rect.left)*g.sx;if(e==="right")P[0]=p.right-(g.rect.left+g.rect.width-g.anchor[0])*g.sx
;if(e==="hcenter")P[0]=p.cx-(g.rect.left+g.rect.width/2-g.anchor[0])*g.sx;if(e==="top")P[1]=p.top+(g.anchor[1]-g.rect.top)*g.sy
;if(e==="bottom")P[1]=p.bottom-(g.rect.top+g.rect.height-g.anchor[1])*g.sy;if(e==="vcenter")P[1]=p.cy-(g.rect.top+g.rect.height/2-g.anchor[1])*g.sy
;g.layer.property("Transform").property("Position").setValue(P);m++}catch(e){}}app.endUndoGroup();if(!m)return i("No layers were aligned (locked or unsupported).");return o({"count":m})},
"distribute":function(e){var r=d();if(!r)return i("Please open a composition first.");var t=r.selectedLayers;if(t.length<3)return i("Please select at least 3 layers.");var a=r.time,n=[]
;for(var l=0;l<t.length;l++){try{n.push(U(t[l],a))}catch(e){}}var s=e==="h"?"cx":"cy"
;if(n.length<3)return i("Please select at least 3 alignable layers (camera, light, and audio layers cannot be distributed).");n.sort(function(e,r){return e[s]-r[s]})
;var p=n[0][s],u=n[n.length-1][s],c=(u-p)/(n.length-1);app.beginUndoGroup("Distribute");for(var f=1;f<n.length-1;f++){try{var v=p+c*f,h=n[f],m=h.pos.slice(0);if(e==="h")m[0]+=v-h.cx;else m[1]+=v-h.cy
;h.layer.property("Transform").property("Position").setValue(m)}catch(e){}}app.endUndoGroup();return o({})},"bounce":function(){var e=d();if(!e)return i("Please open a composition first.")
;var r=e.selectedLayers;if(!r.length)return i("Please select a layer.")
;var t="freq = 3;\ndecay = 6;\n\nn = 0;\nif (numKeys > 0) {\n    n = nearestKey(time).index;\n    if (key(n).time > time) { n--; }\n}\nt = (n > 0) ? time - key(n).time : 0;\nif (n > 0) {\n    amp = velocityAtTime(key(n).time - 0.001);\n    w = freq * Math.PI * 2;\n    wave = Math.sin(t * w) / Math.exp(decay * t) / w;\n    value + amp * wave;\n} else {\n    value;\n}"
;var a=false,n=0;app.beginUndoGroup("Bounce");for(var l=0;l<r.length;l++){var s=r[l].selectedProperties;for(var p=0;p<s.length;p++){var u=s[p];try{if(u.canSetExpression){a=true
;u.expressionEnabled=true;u.expression=t;n++}}catch(e){}}}app.endUndoGroup();if(!a)return i("Please select a property that supports expressions.");return o({"count":n})},
"importImageFile":function(e,r){var t=new File(e);if(!t.exists)return i("No image found");var a;try{a=app.project.importFile(new ImportOptions(t))}catch(e){return i(e.toString())}var n=d()
;if(!n)return o({"placed":false});app.beginUndoGroup("Paste Image");var l=n.layers.add(a);l.selected=true;if(r){try{l.property("Transform").property("Position").setValue([n.width/2,n.height/2])
}catch(e){}}app.endUndoGroup();return o({"placed":true,"name":a.name})},"autoLabel":function(){var e=d();if(!e)return i("Please open or select an active composition first.");var r=e.selectedLayers
;if(r.length===0)return i("Please select at least one layer to auto label.");app.beginUndoGroup("Auto Label Selected Layers");var t=0;try{z(q);for(var a=0;a<r.length;a++){var n=te(r[a])
;if(Y(n)!==true||q[n]===undefined||q[n]===null)n="Other";var l=q[n];if(X(l)!==true)l=q.Other;if(X(l)!==true)l=0;r[a].label=l;t++}}catch(e){app.endUndoGroup()
;return i("Could not apply automatic label colors. "+e.toString())}app.endUndoGroup();return o({"count":t})},"wiggle":function(e){var r;try{r=eval("("+e+")")}catch(e){
return i("Invalid wiggle settings.")}var t=d();if(!t)return i("Please open a composition.");var a=t.selectedLayers;if(!a.length)return i("Please select one or more layers.");var n=r.props||[]
;if(!n.length)return i("Please select at least one property.");var l=m(r.freq,2),s=m(r.amp,20),p=m(r.cmplx,3);var u=m(r.loop,5),c=m(r.post,0),f=m(r.seed,1);var v=r.sep?1:0,h=r.force?1:0
;function m(e,r){e=parseFloat(e);return isNaN(e)?r:e}var y={"pos":"ADBE Position","scl":"ADBE Scale","rot":"ADBE Rotate Z","opa":"ADBE Opacity","anc":"ADBE Anchor Point"};var g=[],P=false
;for(var x=0;x<a.length;x++){var T=null;try{T=a[x].property("ADBE Transform Group")}catch(e){}if(!T)continue;var A=[];for(var S=0;S<n.length;S++){var E=y[n[S]];if(!E)continue;var w=null;try{
w=T.property(E)}catch(e){}if(!w||!w.canSetExpression)continue;var b=false;try{b=w.expressionEnabled&&w.expression&&w.expression!==""}catch(e){}if(b)P=true;A.push(w)}if(A.length)g.push({"layer":a[x],
"props":A})}if(!g.length)return i("Please select at least one property.");if(P&&!h)return o({"confirm":true})
;var D="Wiggle - Frequency",B="Wiggle - Amount",C="Wiggle - Complexity",F="Wiggle - Loop Duration",I="Wiggle - Posterize Time",G="Wiggle - Seed",U="Wiggle - Separate XYZ";function V(e,r,t,a,n){
var o=null;try{o=e.property(t)}catch(e){}if(!o){o=e.addProperty(r);try{o.name=t}catch(e){}}try{o.property(a).setValue(n)}catch(e){try{o.property(1).setValue(n)}catch(e){}}}
var L='var f = effect("'+D+'")("Slider");\n'+'var a = effect("'+B+'")("Slider");\n'+'var o = Math.max(1, Math.round(effect("'+C+'")("Slider")));\n'+'var L = effect("'+F+'")("Slider");\n'+'var pt = effect("'+I+'")("Slider");\n'+'var sd = Math.floor(effect("'+G+'")("Slider"));\n'+'var sep = 0; try { sep = effect("'+U+'")("Checkbox"); } catch (e) {}\n'+"if (pt > 0) posterizeTime(pt);\n"+"function W(s) {\n"+"  seedRandom(s, true);\n"+"  if (L > 0) {\n"+"    var t = time % L;\n"+"    var w1 = wiggle(f, a, o, 0.5, t);\n"+"    var w2 = wiggle(f, a, o, 0.5, t - L);\n"+"    return linear(t, 0, L, w1, w2);\n"+"  }\n"+"  return wiggle(f, a, o);\n"+"}\n"+"var res;\n"+"if (sep == 1 && value instanceof Array) {\n"+"  res = [];\n"+"  for (var i = 0; i < value.length; i++) res.push(W(sd + i * 100)[i]);\n"+"} else res = W(sd);\n"+"res"
;app.beginUndoGroup("Stash Wiggle");var k=0,N=0;for(var M=0;M<g.length;M++){var R=g[M].layer,j=null;try{j=R.property("ADBE Effect Parade")}catch(e){}if(!j)continue;try{
V(j,"ADBE Slider Control",D,"ADBE Slider Control-0001",l);V(j,"ADBE Slider Control",B,"ADBE Slider Control-0001",s);V(j,"ADBE Slider Control",C,"ADBE Slider Control-0001",p)
;V(j,"ADBE Slider Control",F,"ADBE Slider Control-0001",u);V(j,"ADBE Slider Control",I,"ADBE Slider Control-0001",c);V(j,"ADBE Slider Control",G,"ADBE Slider Control-0001",f)
;V(j,"ADBE Checkbox Control",U,"ADBE Checkbox Control-0001",v);N++}catch(e){continue}for(var O=0;O<g[M].props.length;O++){try{g[M].props[O].expression=L;k++}catch(e){}}}app.endUndoGroup()
;if(!k)return i("No properties could be wiggled.");return o({"count":k,"layers":N})},"getLabelSettings":function(){z(q);return o({"types":_,"options":O,"mapping":q,"defaults":K})},
"saveLabelSettings":function(e){try{var r=eval("("+e+")");for(var t in r){if(r.hasOwnProperty(t))q[t]=parseInt(r[t],10)}z(q);s("labelMap",a(q));return o({})}catch(e){
return i("Could not save label settings. "+e.toString())}},"autoMarker":function(e,r){var t=d();if(!t)return i("Please open or select an active composition first.");var a=t.selectedLayers
;if(a.length===0)return i("Please select at least one layer before adding markers.");var n=String(e===undefined||e===null?"":e).replace(/^\s+|\s+$/g,"");if(n==="")n="Scene"
;app.beginUndoGroup("Add Scene Markers");var l=0;try{var s=ae(a);for(var p=0;p<s.length;p++){var u;if(r==="out")u=s[p].outPoint;else u=s[p].inPoint;var c=new MarkerValue(n+" "+ne(p+1,2))
;t.markerProperty.setValueAtTime(u,c);l++}}catch(e){app.endUndoGroup();return i("Could not add composition markers. "+e.toString())}app.endUndoGroup();return o({"count":l})},"loadFX":function(){
var e=d();if(!e)return i("Please open a composition first.");var r=e.selectedLayers;if(!r.length)return i("Please select a source layer.");var a=r[0];var n=null;try{n=a.property("ADBE Effect Parade")
}catch(e){}if(!n||n.numProperties===0)return i("No effects found on the selected layer.");var l=[];try{var s=a.selectedProperties;for(var p=0;p<s.length;p++){var u=R(s[p]);if(u>0){var c=false
;for(var f=0;f<l.length;f++)if(l[f]===u)c=true;if(!c)l.push(u)}}}catch(e){l=[]}if(l.length===0){for(var v=1;v<=n.numProperties;v++)l.push(v)}l.sort(function(e,r){return e-r});var h=null
;for(var m=0;m<l.length;m++)h=V(n.property(l[m]),h);t={"layer":a,"firstKey":h,"indices":l};return o({"effects":l.length})},"pasteFX":function(){if(!t)return i("No effects have been loaded.");var e
;try{e=t.layer;var r=e.name}catch(e){t=null;return i("Source layer no longer exists. Please use Load FX again.")}var a=d();if(!a)return i("Please open a composition first.");var n=a.selectedLayers
;if(!n.length)return i("Please select one or more target layers.");app.beginUndoGroup("Paste FX");var l=0;for(var s=0;s<n.length;s++){var p=n[s];if(L(p,e))continue
;var u=t.firstKey===null?0:p.inPoint-t.firstKey;try{j(e,p,u,t.indices);l++}catch(e){}}app.endUndoGroup();return o({"layers":l})},"getActivation":function(){var e=l("deviceId");if(!e){
e="dev-"+(new Date).getTime()+"-"+Math.floor(Math.random()*1e9).toString(36);s("deviceId",e)}return o({"email":l("licEmail"),"deviceId":e})},"saveActivation":function(e){s("licEmail",String(e))
;s("licAt",""+(new Date).getTime());return o({})},"clearActivation":function(){s("licEmail","");return o({})}}}();