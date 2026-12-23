#target aftereffects
var CB = (function () {
var SECTION = "Stash2";
var OLD_SECTION = "CompBuddy2";   // legacy namespace — one-time migration below
var _fxCache = null;   // FX Sync: cached source layer + first-keyframe time
function jstr(v) {
if (v === null || v === undefined) return "null";
var t = typeof v;
if (t === "number") return isFinite(v) ? String(v) : "null";
if (t === "boolean") return v ? "true" : "false";
if (t === "string") return q(v);
if (v instanceof Array) {
var a = []; for (var i = 0; i < v.length; i++) a.push(jstr(v[i]));
return "[" + a.join(",") + "]";
}
var o = []; for (var k in v) if (v.hasOwnProperty(k)) o.push(q(k) + ":" + jstr(v[k]));
return "{" + o.join(",") + "}";
}
function q(s) {
s = String(s); var out = "\"";
for (var i = 0; i < s.length; i++) {
var c = s.charAt(i), code = s.charCodeAt(i);
if (c === "\"" || c === "\\") out += "\\" + c;
else if (c === "\n") out += "\\n";
else if (c === "\r") out += "\\r";
else if (c === "\t") out += "\\t";
else if (code < 32) out += "\\u" + ("0000" + code.toString(16)).slice(-4);
else out += c;
}
return out + "\"";
}
function ok(o) { o = o || {}; o.ok = true; return jstr(o); }
function err(m) { return jstr({ ok: false, msg: String(m) }); }
function getS(key) {
if (app.settings.haveSetting(SECTION, key)) return app.settings.getSetting(SECTION, key);
if (app.settings.haveSetting(OLD_SECTION, key)) {
var v = app.settings.getSetting(OLD_SECTION, key);
try { app.settings.saveSetting(SECTION, key, "" + v); } catch (eM) {}
return v;
}
return "";
}
function setS(key, val) { app.settings.saveSetting(SECTION, key, "" + val); }
function getRoot() { return getS("root"); }
function libFile() { var r = getRoot(); return r ? new File(r + "/library.json") : null; }
function readLib() {
var def = { categories: ["General"], templates: [] };
var f = libFile(); if (!f || !f.exists) return def;
try { f.open("r"); var t = f.read(); f.close(); if (!t) return def;
var d = eval("(" + t + ")"); if (!d.categories) d.categories = ["General"]; if (!d.templates) d.templates = []; return d;
} catch (e) { return def; }
}
function writeLib(d) { var f = libFile(); if (!f) return false; f.encoding = "UTF-8"; f.open("w"); f.write(jstr(d)); f.close(); return true; }
function sanitize(n) { return String(n).replace(/[\\\/:\*\?"<>\|]/g, "_").replace(/\s+$/, ""); }
function activeComp() { var a = app.project.activeItem; return (a instanceof CompItem) ? a : null; }
function selComp() {
var s = app.project.selection;
for (var i = 0; i < s.length; i++) if (s[i] instanceof CompItem) return s[i];
return activeComp();
}
function hexToRGB(h) {
h = String(h).replace("#", ""); if (h.length === 3) h = h.charAt(0)+h.charAt(0)+h.charAt(1)+h.charAt(1)+h.charAt(2)+h.charAt(2);
var r = parseInt(h.substr(0,2),16)/255, g = parseInt(h.substr(2,2),16)/255, b = parseInt(h.substr(4,2),16)/255;
if (isNaN(r)) return [1,1,1]; return [r,g,b];
}
function tc2sec(s) { var m = String(s).match(/(\d+):(\d+):(\d+)[,.](\d+)/); if (!m) return 0; return (+m[1])*3600 + (+m[2])*60 + (+m[3]) + (+m[4])/1000; }
function applyTiming(layer, base) {
if (!base) return;
try { layer.startTime = base.startTime; layer.inPoint = base.inPoint; layer.outPoint = base.outPoint; } catch (e) {}
}
function moveAnchor(layer, fx, fy, t) {
try {
var ap = layer.property("Transform").property("Anchor Point");
var pos = layer.property("Transform").property("Position");
var rect = layer.sourceRectAtTime(t, false);
var newA = [rect.left + rect.width * fx, rect.top + rect.height * fy];
var oldA = ap.value;
var sc = [100, 100, 100]; try { sc = layer.property("Transform").property("Scale").value; } catch (e) {}
var dx = (newA[0] - oldA[0]) * sc[0] / 100, dy = (newA[1] - oldA[1]) * sc[1] / 100;
ap.setValue([newA[0], newA[1]]);
var p = pos.value;
if (p.length === 2) pos.setValue([p[0] + dx, p[1] + dy]);
else pos.setValue([p[0] + dx, p[1] + dy, p[2]]);
} catch (e) {}
}
function isTextLayer(l) { try { return l.property("Source Text") !== null && (l.property("Source Text").value instanceof TextDocument); } catch (e) { return false; } }
function uniqueLayerName(comp, base) {
var taken = function (nm) { for (var i = 1; i <= comp.numLayers; i++) { if (comp.layer(i).name === nm) return true; } return false; };
if (!taken(base)) return base;
var n = 2; while (taken(base + " " + n)) n++;
return base + " " + n;
}
function splitTextLayer(comp, originalLayer, mode) {
var textProp = originalLayer.property("Source Text");
var textDoc = textProp.valueAtTime(comp.time, false);
var fullText = textDoc.text;
if (!fullText || fullText.length === 0) {
alert("Text layer is empty.");
return;
}
var time = comp.time;
var controllerNull = createControllerNull(comp, originalLayer);
var positions;
if (mode === "letter") {
positions = measureCharacterPositions(originalLayer, fullText, time);
} else if (mode === "word") {
positions = measureWordPositions(originalLayer, fullText, time);
} else if (mode === "line") {
positions = measureLinePositions(originalLayer, fullText, time);
} else {
positions = measureSimplePositions(originalLayer, fullText, mode, time);
}
var newLayers = createSplitLayers(originalLayer, positions, mode, time, controllerNull);
for (var i = newLayers.length - 1; i >= 0; i--) {
newLayers[i].moveBefore(originalLayer);
}
originalLayer.enabled = false;
originalLayer.shy = true;
return newLayers;
}
function createControllerNull(comp, originalLayer) {
var controllerNull = comp.layers.addNull();
controllerNull.name = originalLayer.name + " - Controller";
var transformProps = ["Anchor Point", "Scale", "Rotation", "Opacity"];
for (var p = 0; p < transformProps.length; p++) {
try {
var srcProp = originalLayer.property("Transform").property(transformProps[p]);
var destProp = controllerNull.property("Transform").property(transformProps[p]);
destProp.setValue(srcProp.value);
} catch (error) {
}
}
var srcPos = getLayerPosition(originalLayer);
setLayerPosition(controllerNull, srcPos[0], srcPos[1]);
controllerNull.inPoint = originalLayer.inPoint;
controllerNull.outPoint = originalLayer.outPoint;
controllerNull.moveBefore(originalLayer);
return controllerNull;
}
function measureCharacterPositions(layer, text, time) {
var positions = [];
var measureLayer = layer.duplicate();
measureLayer.name = "TEMP_MEASURE";
var textProps = measureLayer.property("ADBE Text Properties");
var animators = textProps.property("ADBE Text Animators");
var animator = animators.addProperty("ADBE Text Animator");
animator.name = "Measurement Isolator";
var animatorProps = animator.property("ADBE Text Animator Properties");
var scaleProperty = animatorProps.addProperty("ADBE Text Scale 3D");
scaleProperty.setValue([0, 0, 100]); // Scale to 0% on X and Y
var selectors = animator.property("ADBE Text Selectors");
var rangeSelector = selectors.addProperty("ADBE Text Selector");
var advancedProps = rangeSelector.property("ADBE Text Range Advanced");
advancedProps.property("ADBE Text Range Units").setValue(2); // Units: Index
advancedProps.property("ADBE Text Range Type2").setValue(2); // Based On: Characters
advancedProps.property("ADBE Text Selector Mode").setValue(2); // Mode: Subtract (hides instead of shows)
advancedProps.property("ADBE Text Selector Max Amount").setValue(100);
var indexStart = rangeSelector.property("ADBE Text Index Start");
var indexEnd = rangeSelector.property("ADBE Text Index End");
var indexOffset = rangeSelector.property("ADBE Text Index Offset");
indexStart.setValue(0);
indexEnd.setValue(1);
var charIndex = 0; // After Effects' character index (excludes spaces/breaks)
for (var i = 0; i < text.length; i++) {
var ch = text.charAt(i);
if (ch === " " || ch === "\r" || ch === "\n") {
positions.push({
text: ch,
isSpace: true,
stringIndex: i
});
} else {
indexOffset.setValue(charIndex);
var bounds = measureLayer.sourceRectAtTime(time, false);
positions.push({
text: ch,
isSpace: false,
stringIndex: i,
left: bounds.left,
top: bounds.top,
width: bounds.width,
height: bounds.height,
centerX: bounds.left + (bounds.width / 2),
centerY: bounds.top + (bounds.height / 2)
});
charIndex++;
}
}
measureLayer.remove();
return positions;
}
function measureWordPositions(layer, text, time) {
var positions = [];
var words = [];
var currentWord = "";
for (var i = 0; i < text.length; i++) {
var ch = text.charAt(i);
if (ch === " " || ch === "\r" || ch === "\n") {
if (currentWord.length > 0) {
words.push(currentWord);
currentWord = "";
}
} else {
currentWord += ch;
}
}
if (currentWord.length > 0) {
words.push(currentWord);
}
if (words.length === 0) return positions;
var measureLayer = layer.duplicate();
measureLayer.name = "TEMP_MEASURE";
var textProps = measureLayer.property("ADBE Text Properties");
var animators = textProps.property("ADBE Text Animators");
var animator = animators.addProperty("ADBE Text Animator");
animator.name = "Measurement Isolator";
var animatorProps = animator.property("ADBE Text Animator Properties");
var scaleProperty = animatorProps.addProperty("ADBE Text Scale 3D");
scaleProperty.setValue([0, 0, 100]);
var selectors = animator.property("ADBE Text Selectors");
var rangeSelector = selectors.addProperty("ADBE Text Selector");
var advancedProps = rangeSelector.property("ADBE Text Range Advanced");
advancedProps.property("ADBE Text Range Units").setValue(2); // Index
advancedProps.property("ADBE Text Range Type2").setValue(3); // Based On: Words
advancedProps.property("ADBE Text Selector Mode").setValue(2); // Subtract
advancedProps.property("ADBE Text Selector Max Amount").setValue(100);
var indexStart = rangeSelector.property("ADBE Text Index Start");
var indexEnd = rangeSelector.property("ADBE Text Index End");
var indexOffset = rangeSelector.property("ADBE Text Index Offset");
indexStart.setValue(0);
indexEnd.setValue(1);
for (var w = 0; w < words.length; w++) {
indexOffset.setValue(w);
var bounds = measureLayer.sourceRectAtTime(time, false);
positions.push({
text: words[w],
left: bounds.left,
top: bounds.top,
width: bounds.width,
height: bounds.height,
centerX: bounds.left + (bounds.width / 2),
centerY: bounds.top + (bounds.height / 2)
});
}
measureLayer.remove();
return positions;
}
function measureLinePositions(layer, text, time) {
var positions = [];
var lines = text.split(/\r\n|\r|\n/);
var measureLayer = layer.duplicate();
measureLayer.name = "TEMP_MEASURE";
var textProps = measureLayer.property("ADBE Text Properties");
var animators = textProps.property("ADBE Text Animators");
var animator = animators.addProperty("ADBE Text Animator");
animator.name = "Measurement Isolator";
var animatorProps = animator.property("ADBE Text Animator Properties");
var scaleProperty = animatorProps.addProperty("ADBE Text Scale 3D");
scaleProperty.setValue([0, 0, 100]);
var selectors = animator.property("ADBE Text Selectors");
var rangeSelector = selectors.addProperty("ADBE Text Selector");
var advancedProps = rangeSelector.property("ADBE Text Range Advanced");
advancedProps.property("ADBE Text Range Units").setValue(2); // Index
advancedProps.property("ADBE Text Range Type2").setValue(4); // Based On: Lines
advancedProps.property("ADBE Text Selector Mode").setValue(2); // Subtract
advancedProps.property("ADBE Text Selector Max Amount").setValue(100);
var indexStart = rangeSelector.property("ADBE Text Index Start");
var indexEnd = rangeSelector.property("ADBE Text Index End");
var indexOffset = rangeSelector.property("ADBE Text Index Offset");
indexStart.setValue(0);
indexEnd.setValue(1);
for (var l = 0; l < lines.length; l++) {
if (lines[l].length > 0) {
indexOffset.setValue(l);
var bounds = measureLayer.sourceRectAtTime(time, false);
positions.push({
text: lines[l],
left: bounds.left,
top: bounds.top,
width: bounds.width,
height: bounds.height,
centerX: bounds.left + (bounds.width / 2),
centerY: bounds.top + (bounds.height / 2)
});
}
}
measureLayer.remove();
return positions;
}
function measureSimplePositions(layer, text, mode, time) {
var positions = [];
var units = [];
if (mode === "sentence") {
var remaining = text;
while (remaining.length > 0) {
var match = remaining.match(/^(.*?[.!?]+[\s]*)/);
if (match) {
units.push(match[1]);
remaining = remaining.substring(match[1].length);
} else {
if (remaining.replace(/\s/g, '').length > 0) {
units.push(remaining);
}
break;
}
}
} else if (mode === "paragraph") {
var paragraphs = text.split(/\n\s*\n/);
for (var i = 0; i < paragraphs.length; i++) {
if (paragraphs[i].replace(/\s/g, '').length > 0) {
units.push(paragraphs[i]);
}
}
}
for (var u = 0; u < units.length; u++) {
var tempLayer = layer.duplicate();
var tempTextProp = tempLayer.property("Source Text");
var tempTextDoc = tempTextProp.value;
tempTextDoc.text = units[u];
tempTextProp.setValue(tempTextDoc);
var bounds = tempLayer.sourceRectAtTime(time, false);
positions.push({
text: units[u],
left: bounds.left,
top: bounds.top,
width: bounds.width,
height: bounds.height,
centerX: bounds.left + (bounds.width / 2),
centerY: bounds.top + (bounds.height / 2)
});
tempLayer.remove();
}
return positions;
}
function trimString(str) {
return str.replace(/^\s+|\s+$/g, '');
}
function createSplitLayers(originalLayer, positions, mode, time, controllerNull) {
var newLayers = [];
for (var i = 0; i < positions.length; i++) {
var pos = positions[i];
if (mode === "letter" && pos.isSpace) continue;
var newLayer = originalLayer.duplicate();
var layerName = trimString(pos.text.replace(/[\r\n]+/g, ' ')); // Remove line breaks, trim whitespace
if (layerName.length > 50) {
layerName = layerName.substring(0, 47) + "..."; // Limit length for readability
}
newLayer.name = layerName || originalLayer.name + " - " + (i + 1); // Fallback if empty
var newTextProp = newLayer.property("Source Text");
var newTextDoc = newTextProp.value;
newTextDoc.text = pos.text;
newTextProp.setValue(newTextDoc);
var newBounds = newLayer.sourceRectAtTime(time, false);
newLayer.property("Transform").property("Anchor Point").setValue([0, 0]);
newLayer.parent = controllerNull;
var offsetX = newBounds.left + (newBounds.width / 2);  // Center X relative to anchor
var offsetY = newBounds.top + (newBounds.height / 2);   // Center Y relative to anchor
var posX = pos.centerX - offsetX;
var posY = pos.centerY - offsetY;
setLayerPosition(newLayer, posX, posY);
newLayer.opened = false;
newLayers.push(newLayer);
}
return newLayers;
}
function setLayerPosition(layer, x, y) {
var transform = layer.property("Transform");
var posProp = transform.property("Position");
if (posProp.dimensionsSeparated) {
transform.property("X Position").setValue(x);
transform.property("Y Position").setValue(y);
} else {
posProp.setValue([x, y]);
}
}
function getLayerPosition(layer) {
var transform = layer.property("Transform");
var posProp = transform.property("Position");
if (posProp.dimensionsSeparated) {
return [
transform.property("X Position").value,
transform.property("Y Position").value
];
} else {
return posProp.value;
}
}
function precomposeSpan(c, layers, name) {
var minIn = null, maxOut = null, idx = [];
for (var i = 0; i < layers.length; i++) {
var L = layers[i];
if (minIn === null || L.inPoint < minIn) minIn = L.inPoint;
if (maxOut === null || L.outPoint > maxOut) maxOut = L.outPoint;
idx.push(L.index);
}
idx.sort(function (a, b) { return a - b; });
var newComp = c.layers.precompose(idx, name, true);   // true = move all attributes
var span = maxOut - minIn;
if (span > 0) {
for (var k = 1; k <= newComp.numLayers; k++) {
try { newComp.layer(k).startTime = newComp.layer(k).startTime - minIn; } catch (e) {}
}
try { newComp.duration = span; } catch (e2) {}    // comp duration = selected layers ka exact span
for (var j = 1; j <= c.numLayers; j++) {
if (c.layer(j).source === newComp) {
try { c.layer(j).startTime = minIn; } catch (e3) {}
try { c.layer(j).inPoint = minIn; c.layer(j).outPoint = maxOut; } catch (e4) {}
break;
}
}
}
return newComp;
}
function layerBounds(layer, t) {
var rect = layer.sourceRectAtTime(t, false);
var anchor = layer.property("Transform").property("Anchor Point").value;
var pos = layer.property("Transform").property("Position").value;
var sc = [100, 100]; try { sc = layer.property("Transform").property("Scale").value; } catch (e) {}
var sx = sc[0] / 100, sy = sc[1] / 100;
var left = pos[0] + (rect.left - anchor[0]) * sx;
var top = pos[1] + (rect.top - anchor[1]) * sy;
var w = rect.width * sx, h = rect.height * sy;
return { left: left, top: top, width: w, height: h, right: left + w, bottom: top + h,
cx: left + w / 2, cy: top + h / 2, pos: pos, anchor: anchor, sx: sx, sy: sy, rect: rect, layer: layer };
}
function fxMinKeyTime(group, cur) {
for (var i = 1; i <= group.numProperties; i++) {
var p = group.property(i);
if (p.propertyType === PropertyType.PROPERTY) {
if (p.numKeys > 0) { var tt = p.keyTime(1); if (cur === null || tt < cur) cur = tt; }
} else { cur = fxMinKeyTime(p, cur); }
}
return cur;
}
function sameLayer(a, b) { try { return a.index === b.index && a.containingComp.id === b.containingComp.id; } catch (e) { return false; } }
function copyKeys(sp, dp, offset) {
for (var k = 1; k <= sp.numKeys; k++) { try { dp.setValueAtTime(sp.keyTime(k) + offset, sp.keyValue(k)); } catch (e) {} }
for (var m = 1; m <= dp.numKeys; m++) {
try { dp.setInterpolationTypeAtKey(m, sp.keyInInterpolationType(m), sp.keyOutInterpolationType(m)); } catch (e) {}
try {
if (sp.isSpatial) {
dp.setSpatialAutoBezierAtKey(m, sp.keySpatialAutoBezier(m));
dp.setSpatialContinuousAtKey(m, sp.keySpatialContinuous(m));
dp.setSpatialTangentsAtKey(m, sp.keyInSpatialTangent(m), sp.keyOutSpatialTangent(m));
dp.setRovingAtKey(m, sp.keyRoving(m));
}
} catch (e) {}
try { dp.setTemporalContinuousAtKey(m, sp.keyTemporalContinuous(m)); } catch (e) {}
try { dp.setTemporalAutoBezierAtKey(m, sp.keyTemporalAutoBezier(m)); } catch (e) {}
try { dp.setTemporalEaseAtKey(m, sp.keyInTemporalEase(m), sp.keyOutTemporalEase(m)); } catch (e) {}
}
}
function copyProp(sp, dp, offset) {
try { if (sp.expressionEnabled && sp.expression) dp.expression = sp.expression; } catch (e) {}
if (sp.numKeys > 0) { if (dp.canVaryOverTime) copyKeys(sp, dp, offset); }
else { try { dp.setValue(sp.value); } catch (e) {} }
}
function copyGroupProps(sg, dg, offset) {
for (var i = 1; i <= sg.numProperties; i++) {
var sp = sg.property(i), dp = null;
try { dp = dg.property(sp.matchName); } catch (e) {}
if (!dp) { try { dp = dg.property(i); } catch (e2) {} }
if (!dp) continue;
if (sp.propertyType === PropertyType.PROPERTY) copyProp(sp, dp, offset);
else copyGroupProps(sp, dp, offset);
}
}
function effectAncestorIndex(prop) {
var p = prop;
try {
while (p && p.parentProperty) {
if (p.parentProperty.matchName === "ADBE Effect Parade") return p.propertyIndex;
p = p.parentProperty;
}
} catch (e) {}
return -1;
}
function copyEffects(src, dst, offset, indices) {
var sFx = src.property("ADBE Effect Parade"), dFx = dst.property("ADBE Effect Parade");
for (var j = 0; j < indices.length; j++) {
var i = indices[j];
var eff = sFx.property(i), nEff;
try { nEff = dFx.addProperty(eff.matchName); } catch (e) { continue; }
try { nEff.name = eff.name; } catch (e2) {}
try { nEff.enabled = eff.enabled; } catch (e3) {}
copyGroupProps(eff, nEff, offset);
}
}
var LABEL_COLOR_OPTIONS = [
{name: "None", value: 0}, {name: "Red", value: 1}, {name: "Yellow", value: 2},
{name: "Aqua", value: 3}, {name: "Green", value: 9}, {name: "Blue", value: 8},
{name: "Purple", value: 10}, {name: "Orange", value: 11}, {name: "Lavender", value: 5},
{name: "Peach", value: 6}, {name: "Sea Foam", value: 7}, {name: "Pink", value: 4},
{name: "Fuchsia", value: 13}, {name: "Sandstone", value: 15}
];
var AUTO_LABEL_LAYER_TYPES = ["Text", "Shape", "Video", "Image", "Audio", "Footage", "Adjustment", "Null", "Precomp", "Camera", "Light", "Other"];
var defaultLabelMapping = {
Text: 2, Shape: 8, Video: 9, Image: 10, Audio: 3, Footage: 9,
Adjustment: 11, Null: 1, Precomp: 10, Camera: 3, Light: 5, Other: 0
};
function copyLabelMapping(sourceMapping) {
var outputMapping = {}, key;
for (key in sourceMapping) { if (sourceMapping.hasOwnProperty(key)) outputMapping[key] = sourceMapping[key]; }
return outputMapping;
}
function isKnownLabelValue(labelValue) {
for (var i = 0; i < LABEL_COLOR_OPTIONS.length; i++) { if (LABEL_COLOR_OPTIONS[i].value === labelValue) return true; }
return false;
}
function isKnownAutoLabelLayerType(layerTypeName) {
for (var i = 0; i < AUTO_LABEL_LAYER_TYPES.length; i++) { if (AUTO_LABEL_LAYER_TYPES[i] === layerTypeName) return true; }
return false;
}
function normalizeLabelMapping(labelMapping) {
for (var i = 0; i < AUTO_LABEL_LAYER_TYPES.length; i++) {
var layerTypeName = AUTO_LABEL_LAYER_TYPES[i];
if (labelMapping[layerTypeName] === undefined || labelMapping[layerTypeName] === null || isKnownLabelValue(labelMapping[layerTypeName]) !== true) {
if (defaultLabelMapping[layerTypeName] !== undefined && defaultLabelMapping[layerTypeName] !== null) labelMapping[layerTypeName] = defaultLabelMapping[layerTypeName];
else labelMapping[layerTypeName] = 0;
}
}
}
var currentLabelMapping = copyLabelMapping(defaultLabelMapping);
normalizeLabelMapping(currentLabelMapping);
function loadPersistedLabelMapping() {
try {
var raw = getS("labelMap");
if (!raw) return;
var saved = eval("(" + raw + ")");
for (var k in saved) { if (saved.hasOwnProperty(k)) currentLabelMapping[k] = saved[k]; }
normalizeLabelMapping(currentLabelMapping);
} catch (e) {}
}
loadPersistedLabelMapping();
function getProjectItemExtension(item) {
var fileName = "", dotIndex;
try { if (item.file !== null && item.file !== undefined) fileName = item.file.name; } catch (fileErr) {}
if (fileName === "") {
try { if (item.mainSource !== null && item.mainSource !== undefined && item.mainSource.file !== null && item.mainSource.file !== undefined) fileName = item.mainSource.file.name; } catch (sourceFileErr) {}
}
dotIndex = fileName.lastIndexOf(".");
if (dotIndex < 0 || dotIndex >= fileName.length - 1) return "";
return fileName.substring(dotIndex + 1).toLowerCase();
}
function isImageExtension(e) { return e === "jpg" || e === "jpeg" || e === "png" || e === "gif" || e === "tif" || e === "tiff" || e === "bmp" || e === "psd" || e === "ai" || e === "eps" || e === "svg" || e === "webp"; }
function isAudioExtension(e) { return e === "wav" || e === "mp3" || e === "aif" || e === "aiff" || e === "m4a" || e === "aac" || e === "ogg" || e === "flac"; }
function isVideoExtension(e) { return e === "mp4" || e === "mov" || e === "avi" || e === "mkv" || e === "webm" || e === "mxf" || e === "m4v" || e === "mpg" || e === "mpeg" || e === "wmv"; }
function getFootageLayerTypeName(footageItem) {
if (footageItem === null || footageItem === undefined) return "Other";
try { if (footageItem.mainSource !== null && footageItem.mainSource !== undefined && footageItem.mainSource instanceof SolidSource) return "Other"; } catch (solidErr) {}
var extension = getProjectItemExtension(footageItem);
if (extension !== "") {
if (isAudioExtension(extension) === true) return "Audio";
if (isImageExtension(extension) === true) return "Image";
if (isVideoExtension(extension) === true) return "Video";
}
try { if (footageItem.hasAudio === true && footageItem.hasVideo !== true) return "Audio"; } catch (audioErr) {}
try { if (footageItem.mainSource !== null && footageItem.mainSource !== undefined && footageItem.mainSource.isStill === true) return "Image"; } catch (stillErr) {}
try { if (footageItem.hasVideo === true) return "Video"; } catch (videoErr) {}
return "Footage";
}
function getLayerTypeName(layer) {
if (layer === null || layer === undefined) return "Other";
if (layer instanceof TextLayer) return "Text";
if (layer instanceof ShapeLayer) return "Shape";
if (layer instanceof CameraLayer) return "Camera";
if (layer instanceof LightLayer) return "Light";
if (layer.nullLayer === true) return "Null";
if (layer.adjustmentLayer === true) return "Adjustment";
if (layer.source !== null && layer.source !== undefined && layer.source instanceof CompItem) return "Precomp";
if (layer.source !== null && layer.source !== undefined && layer.source instanceof FootageItem) return getFootageLayerTypeName(layer.source);
return "Other";
}
function sortLayersByInPoint(layers) {
var sortedLayers = [];
for (var i = 0; i < layers.length; i++) sortedLayers.push(layers[i]);
sortedLayers.sort(function (a, b) {
if (a.inPoint === b.inPoint) return a.index - b.index;
return a.inPoint - b.inPoint;
});
return sortedLayers;
}
function padNumber(value, digits) {
var output = String(value);
while (output.length < digits) output = "0" + output;
return output;
}
function getFolderItem(name) {
var p = app.project;
for (var i = 1; i <= p.numItems; i++) { var it = p.item(i); if (it instanceof FolderItem && it.name === name) return it; }
return p.items.addFolder(name);
}
return {
chooseRoot: function () {
var f = Folder.selectDialog("Select your Stash template folder");
if (!f) return err("cancelled");
setS("root", f.fsName);
var th = new Folder(f.fsName + "/_thumbs"); if (!th.exists) th.create();
if (!libFile().exists) writeLib(readLib());
return ok({ root: f.fsName });
},
getRoot: function () { return ok({ root: getRoot() }); },
getLibrary: function () { var d = readLib(); d.root = getRoot(); d.ok = true; return jstr(d); },
addCategory: function (name) {
name = sanitize(name); if (!name) return err("Name cannot be empty.");
if (!getRoot()) return err("Please set a template folder first.");
var d = readLib(), has = false;
for (var i = 0; i < d.categories.length; i++) if (d.categories[i] === name) has = true;
if (!has) d.categories.push(name);
var cf = new Folder(getRoot() + "/" + name); if (!cf.exists) cf.create();
writeLib(d); return ok({ categories: d.categories });
},
renameCategory: function (oldName, newName) {
newName = sanitize(newName); if (!newName) return err("Name cannot be empty.");
var root = getRoot(); if (!root) return err("Please set a template folder first.");
var d = readLib();
var exists = false, clash = false;
for (var i = 0; i < d.categories.length; i++) {
if (d.categories[i] === oldName) exists = true;
if (d.categories[i] === newName) clash = true;
}
if (!exists) return err("Category not found.");
if (clash) return err("A category with that name already exists.");
try { var f = new Folder(root + "/" + oldName); if (f.exists) f.rename(newName); } catch (e) {}
for (var j = 0; j < d.categories.length; j++) if (d.categories[j] === oldName) d.categories[j] = newName;
for (var k = 0; k < d.templates.length; k++) {
if (d.templates[k].category === oldName) {
d.templates[k].category = newName;
var parts = String(d.templates[k].file).split("/");
d.templates[k].file = newName + "/" + parts[parts.length - 1];
}
}
writeLib(d); return ok({ categories: d.categories });
},
deleteCategory: function (name) {
var root = getRoot(); if (!root) return err("Please set a template folder first.");
if (name === "General") return err("The General category cannot be deleted.");
var d = readLib(), exists = false;
for (var i = 0; i < d.categories.length; i++) if (d.categories[i] === name) exists = true;
if (!exists) return err("Category not found.");
var hasGen = false; for (var g = 0; g < d.categories.length; g++) if (d.categories[g] === "General") hasGen = true;
if (!hasGen) d.categories.push("General");
var genFolder = new Folder(root + "/General"); if (!genFolder.exists) genFolder.create();
var movedT = 0;
for (var k = 0; k < d.templates.length; k++) {
var t = d.templates[k];
if (t.category !== name) continue;
var parts = String(t.file).split("/");
var fname = parts[parts.length - 1];
try {
var src = new File(root + "/" + t.file);
var dst = new File(genFolder.fsName + "/" + fname);
if (src.exists) { src.copy(dst.fsName); if (dst.exists) src.remove(); }
} catch (e) {}
t.category = "General"; t.file = "General/" + fname; movedT++;
}
for (var m = d.categories.length - 1; m >= 0; m--) if (d.categories[m] === name) d.categories.splice(m, 1);
try { var cf = new Folder(root + "/" + name); if (cf.exists) cf.remove(); } catch (e2) {}
writeLib(d); return ok({ categories: d.categories, moved: movedT });
},
addComp: function (category) {
var root = getRoot(); if (!root) return err("Please set a template folder first.");
var comp = selComp(); if (!comp) return err("Please select a composition.");
if (!app.project.file) return err("Please save your project first (Ctrl+S).");
category = sanitize(category || "General") || "General";
var catFolder = new Folder(root + "/" + category); if (!catFolder.exists) catFolder.create();
var thumbs = new Folder(root + "/_thumbs"); if (!thumbs.exists) thumbs.create();
var base = sanitize(comp.name), stamp = new Date().getTime();
var destFile = new File(catFolder.fsName + "/" + base + ".aep");
var thumbFile = new File(thumbs.fsName + "/" + base + "_" + stamp + ".png");
var meta = { id: "t" + stamp, name: comp.name, category: category, w: comp.width, h: comp.height,
dur: Math.round(comp.duration * 10) / 10, fps: Math.round(comp.frameRate * 100) / 100,
file: category + "/" + base + ".aep", thumb: "_thumbs/" + thumbFile.name };
try { comp.saveFrameToPng(comp.time, thumbFile); } catch (e) { meta.thumb = ""; }
var orig = app.project.file;
try {
app.project.save(); app.project.save(destFile);
app.project.reduceProject([comp]); app.project.save();
} catch (e) { try { if (orig) app.open(orig); } catch (e2) {} return err("Save failed: " + e.toString()); }
app.open(orig);
var d = readLib(), hasCat = false;
for (var i = 0; i < d.categories.length; i++) if (d.categories[i] === category) hasCat = true;
if (!hasCat) d.categories.push(category);
var rep = -1; for (var j = 0; j < d.templates.length; j++) if (d.templates[j].file === meta.file) rep = j;
if (rep >= 0) d.templates[rep] = meta; else d.templates.push(meta);
writeLib(d); return ok({ template: meta });
},
importTemplate: function (relPath, compName) {
var root = getRoot(); if (!root) return err("no root");
var f = new File(root + "/" + relPath); if (!f.exists) return err("Template file not found.");
var active = activeComp();           // capture BEFORE import
var before = app.project.numItems;
try { app.project.importFile(new ImportOptions(f)); } catch (e) { return err(e.toString()); }
var target = null, firstNew = null;
for (var i = before + 1; i <= app.project.numItems; i++) {
var it = app.project.item(i);
if (it instanceof CompItem) {
if (!firstNew) firstNew = it;
var used = 0; try { used = it.usedIn.length; } catch (e) {}
if (used === 0) {
if (compName && it.name === compName) { target = it; break; }
if (!target) target = it;
}
}
}
if (!target) target = firstNew;
if (!active) return ok({ placed: false });   // sirf project me import hua
if (target) {
app.beginUndoGroup("Stash Import");
active.layers.add(target);
app.endUndoGroup();
return ok({ placed: true, name: target.name });
}
return ok({ placed: false });
},
renameTemplate: function (id, newName) {
newName = sanitize(newName); if (!newName) return err("Name cannot be empty.");
var root = getRoot(), d = readLib(), idx = -1;
for (var i = 0; i < d.templates.length; i++) if (d.templates[i].id === id) idx = i;
if (idx < 0) return err("not found");
var t = d.templates[idx];
var oldFile = new File(root + "/" + t.file);
var newRel = t.category + "/" + newName + ".aep";
var newFile = new File(root + "/" + newRel);
try { if (oldFile.exists) oldFile.rename(newName + ".aep"); } catch (e) {}
t.name = newName; t.file = newRel; writeLib(d); return ok({});
},
deleteTemplate: function (id) {
var root = getRoot(), d = readLib(), idx = -1;
for (var i = 0; i < d.templates.length; i++) if (d.templates[i].id === id) idx = i;
if (idx < 0) return err("not found");
var t = d.templates[idx];
try { var af = new File(root + "/" + t.file); if (af.exists) af.remove(); } catch (e) {}
try { if (t.thumb) { var tf = new File(root + "/" + t.thumb); if (tf.exists) tf.remove(); } } catch (e) {}
d.templates.splice(idx, 1); writeLib(d); return ok({});
},
anchorGrid: function (fx, fy) {
var c = activeComp(); if (!c) return err("Please open a composition first.");
var sel = c.selectedLayers; if (!sel.length) return err("Please select one or more layers.");
app.beginUndoGroup("Stash Anchor");
for (var i = 0; i < sel.length; i++) moveAnchor(sel[i], fx, fy, c.time);
app.endUndoGroup(); return ok({});
},
createNull: function () {
var c = activeComp(); if (!c) return err("Please open a composition first.");
app.beginUndoGroup("Create Null");
var sel = c.selectedLayers.slice(0);          // capture BEFORE adding null
var nul = c.layers.addNull();
try { moveAnchor(nul, 0.5, 0.5, c.time); } catch (e) {}   // anchor point ko null ke center pe (visual position same)
for (var i = 0; i < sel.length; i++) { try { sel[i].parent = nul; } catch (e) {} }
app.endUndoGroup(); return ok({ parented: sel.length });
},
createAdjustment: function () {
var c = activeComp(); if (!c) return err("Please open a composition first.");
app.beginUndoGroup("Adjustment");
var base = c.selectedLayers.length ? c.selectedLayers[0] : null;
var s = c.layers.addSolid([1,1,1], "Adjustment Layer", c.width, c.height, 1, c.duration);
s.adjustmentLayer = true; applyTiming(s, base);
app.endUndoGroup(); return ok({});
},
createSolid: function () {
var c = activeComp(); if (!c) return err("Please open a composition first.");
app.beginUndoGroup("Create Solid");
c.layers.addSolid([1, 1, 1], "White Solid", c.width, c.height, c.pixelAspect);
app.endUndoGroup(); return ok({});
},
createCamera: function () {
var c = activeComp(); if (!c) return err("Please open a composition first.");
app.beginUndoGroup("Create Camera + Controller");
try {
var nul = c.layers.addNull();
nul.name = uniqueLayerName(c, "CameraController");
nul.threeDLayer = true;
nul.property("Transform").property("Position").setValue([c.width / 2, c.height / 2, 0]);
var cam = c.layers.addCamera("Camera 1", [c.width / 2, c.height / 2]);
var p = cam.property("Transform").property("Position").value;
var z = (p.length > 2) ? p[2] : -2666.7;
cam.property("Transform").property("Position").setValue([c.width / 2, c.height / 2, z]);
cam.property("Transform").property("Point of Interest").setValue([c.width / 2, c.height / 2, 0]);
cam.parent = nul;
nul.moveToBeginning();
} catch (e) { app.endUndoGroup(); return err(e.toString()); }
app.endUndoGroup(); return ok({});
},
alignStarts: function () {
var c = activeComp(); if (!c) return err("Please open a composition first.");
var sel = c.selectedLayers; if (sel.length < 2) return err("Please select at least 2 layers.");
var min = sel[0].startTime;
for (var i = 1; i < sel.length; i++) if (sel[i].startTime < min) min = sel[i].startTime;
app.beginUndoGroup("Reset Stagger");
for (var j = 0; j < sel.length; j++) { try { sel[j].startTime = min; } catch (e) {} }
app.endUndoGroup(); return ok({});
},
timeOffset: function (mode, step, group) {
var c = activeComp(); if (!c) return err("Please open a composition first.");
var sel = c.selectedLayers; if (sel.length < 2) return err("Please select at least 2 layers.");
step = parseFloat(step); if (isNaN(step)) step = 5;
group = parseInt(group); if (isNaN(group) || group < 1) group = 1;
var fd = c.frameDuration;
sel.sort(function (a, b) { return a.index - b.index; });
var n = sel.length, groups = Math.ceil(n / group), center = (groups - 1) / 2;
app.beginUndoGroup("Time Offset");
for (var i = 0; i < n; i++) {
var g = Math.floor(i / group), k;
if (mode === "down") k = g;
else if (mode === "up") k = (groups - 1 - g);
else if (mode === "center") k = Math.abs(g - center);
else if (mode === "reverse") k = (center - Math.abs(g - center)) + 0; // ^ shape (edges 0, middle most)
else if (mode === "random") k = Math.random() * (groups - 1);
else k = g;
try { sel[i].startTime = sel[i].startTime + k * step * fd; } catch (e) {}   // locked layer -> skip
}
app.endUndoGroup(); return ok({});
},
precomp: function () {
var c = activeComp(); if (!c) return err("Please open a composition first.");
var sel = c.selectedLayers; if (!sel.length) return err("Please select one or more layers.");
app.beginUndoGroup("PreComp");
try { precomposeSpan(c, sel, "Precomp " + (new Date().getTime() % 10000)); }
catch (e) { app.endUndoGroup(); return err(e.toString()); }
app.endUndoGroup(); return ok({});
},
multiPrecomp: function (group, prefix) {
var c = activeComp(); if (!c) return err("Please open a composition first.");
var sel = c.selectedLayers; if (!sel.length) return err("Please select one or more layers.");
group = parseInt(group); if (isNaN(group) || group < 1) group = 2;
prefix = sanitize(prefix || "Group") || "Group";
var indices = [];
for (var i = 0; i < sel.length; i++) indices.push(sel[i].index);
indices.sort(function (a, b) { return a - b; });
var chunks = [], cur = [];
for (var i2 = 0; i2 < indices.length; i2++) { cur.push(indices[i2]); if (cur.length === group) { chunks.push(cur); cur = []; } }
if (cur.length) chunks.push(cur);
app.beginUndoGroup("Multi PreComp");
var made = 0;
for (var k = chunks.length - 1; k >= 0; k--) {
var layerObjs = [];
for (var j = 0; j < chunks[k].length; j++) { try { layerObjs.push(c.layer(chunks[k][j])); } catch (e) {} }
if (layerObjs.length) { try { precomposeSpan(c, layerObjs, prefix + "_" + (k + 1)); made++; } catch (e2) {} }
}
app.endUndoGroup(); return ok({ count: made });
},
decomp: function () {
var c = activeComp(); if (!c) return err("Please open a composition first.");
var sel = c.selectedLayers; if (!sel.length) return err("Please select one or more precomp layers.");
var targets = [];
for (var t = 0; t < sel.length; t++) {
var cand = sel[t];
if (cand.source && cand.source instanceof CompItem) targets.push(cand);
}
if (!targets.length) return err("No precomp layers found in the selection.");
targets.sort(function (a, b) { return b.index - a.index; });
var done = 0, skipped = sel.length - targets.length, lastErr = "";
app.beginUndoGroup("Decomp");
for (var d = 0; d < targets.length; d++) {
var L = targets[d];
var src = L.source;
var off = L.startTime;
try {
for (var i = 1; i <= src.numLayers; i++) {
var sl = src.layer(i);
var oS = sl.startTime, oI = sl.inPoint, oO = sl.outPoint;   // precomp-internal timing
var origName = sl.name;
var SENT = "__STASH_DECOMP__" + i + "_" + (new Date().getTime()) + "_" + Math.floor(Math.random() * 1e6);
try { sl.name = SENT; } catch (eN) {}
var before = c.numLayers;
sl.copyToComp(c);                  // saari properties deep-copy (fx/keys/expr/masks/switches/parent...)
try { sl.name = origName; } catch (eR) {}   // source layer ka naam restore
if (c.numLayers <= before) continue;        // copy nakaam (rare) -> skip
var nl = null;
for (var f = 1; f <= c.numLayers; f++) { if (c.layer(f).name === SENT) { nl = c.layer(f); break; } }
if (!nl) continue;                          // copy mila nahi -> kuch mat chhedo (safe)
try { nl.name = origName; } catch (eN2) {}  // copy ka real naam wapas
try { nl.startTime = oS + off; } catch (e1) {}   // exact original Start
try { nl.inPoint = oI + off; } catch (e2) {}     // exact original In
try { nl.outPoint = oO + off; } catch (e3) {}    // exact original Out
try { nl.moveBefore(L); } catch (e4) {}          // precomp layer ke just upar -> order preserve
}
L.remove();   // sirf yeh precomp hatao, baaki kuch nahi
done++;
} catch (e) { lastErr = e.toString(); }   // ek layer fail -> baaki continue, kabhi ruko mat
}
app.endUndoGroup();
if (!done) return err("Decomp fail: " + (lastErr || "unknown"));
return ok({ count: done, skipped: skipped });
},
independent: function () {
var c = activeComp(); if (!c) return err("Please open an active composition first.");
var sel = c.selectedLayers; if (sel.length !== 1) return err("Please select one precomp layer.");
var L = sel[0];
if (!(L.source && L.source instanceof CompItem)) return err("Please select a precomp layer.");
app.beginUndoGroup("Independent");
try {
var dup = L.source.duplicate();
dup.name = L.source.name + " (Indep)";
var nl = c.layers.add(dup);                 // active timeline me naya layer
try { nl.startTime = L.startTime; nl.inPoint = L.inPoint; nl.outPoint = L.outPoint; nl.moveBefore(L); } catch (e2) {}
} catch (e) { app.endUndoGroup(); return err(e.toString()); }
app.endUndoGroup(); return ok({});
},
importSRT: function (fontSize, hexColor, strokeW, fontName) {
var c = activeComp(); if (!c) return err("Please open a composition first.");
var f = File.openDialog("Select .srt file", "Subtitle:*.srt");
if (!f) return err("cancelled");
f.open("r"); var txt = f.read(); f.close();
txt = txt.replace(/\r/g, "");
var blocks = txt.split(/\n\s*\n/);
fontSize = parseFloat(fontSize) || 60;
strokeW = parseFloat(strokeW); if (isNaN(strokeW)) strokeW = 4;
var rgb = hexToRGB(hexColor || "#ffffff");
app.beginUndoGroup("Auto Captions");
var made = 0;
for (var b = 0; b < blocks.length; b++) {
var lines = blocks[b].split("\n");
var tcIdx = -1;
for (var li = 0; li < lines.length; li++) if (lines[li].indexOf("-->") >= 0) { tcIdx = li; break; }
if (tcIdx < 0) continue;
var parts = lines[tcIdx].split("-->");
var inT = tc2sec(parts[0]), outT = tc2sec(parts[1]);
var textArr = []; for (var ti = tcIdx + 1; ti < lines.length; ti++) textArr.push(lines[ti]);
var caption = textArr.join("\r"); if (!caption.replace(/\s/g, "")) continue;
try {
var tl = c.layers.addText(caption);
var td = tl.property("Source Text").value;
td.resetCharStyle();
td.fontSize = fontSize;
td.fillColor = rgb; td.applyFill = true;
if (fontName) { try { td.font = fontName; } catch (e) {} }
if (strokeW > 0) { td.applyStroke = true; td.strokeColor = [0,0,0]; td.strokeWidth = strokeW; td.strokeOverFill = false; }
td.justification = ParagraphJustification.CENTER_JUSTIFY;
tl.property("Source Text").setValue(td);
tl.property("Transform").property("Position").setValue([c.width / 2, c.height * 0.85]);
tl.startTime = 0; tl.inPoint = inT; tl.outPoint = outT;
made++;
} catch (e) {}
}
app.endUndoGroup(); return ok({ count: made });
},
organize: function () {
var p = app.project; app.beginUndoGroup("Organize Files");
var arr = []; for (var i = 1; i <= p.numItems; i++) arr.push(p.item(i));
var fC = null, fS = null, fA = null, fV = null, fI = null, moved = 0;
for (var k = 0; k < arr.length; k++) {
try {
var it = arr[k];
if (it instanceof FolderItem) continue;
if (it instanceof CompItem) { if (!fC) fC = getFolderItem("Comps"); it.parentFolder = fC; moved++; continue; }
if (it instanceof FootageItem) {
var src = it.mainSource;
if (src instanceof SolidSource) { if (!fS) fS = getFolderItem("Solids"); it.parentFolder = fS; moved++; }
else if (src.isStill) { if (!fI) fI = getFolderItem("Images"); it.parentFolder = fI; moved++; }
else if (it.hasVideo) { if (!fV) fV = getFolderItem("Video"); it.parentFolder = fV; moved++; }
else if (it.hasAudio) { if (!fA) fA = getFolderItem("Audio"); it.parentFolder = fA; moved++; }
}
} catch (e) {}
}
app.endUndoGroup(); return ok({ moved: moved });
},
purge: function () { try { app.purge(PurgeTarget.ALL_CACHES); return ok({}); } catch (e) { return err(e.toString()); } },
textExplode: function (mode) {
var c = activeComp(); if (!c) return err("Please open a composition first.");
var sel = c.selectedLayers, L = null;
for (var i = 0; i < sel.length; i++) if (isTextLayer(sel[i])) { L = sel[i]; break; }
if (!L) return err("Please select a text layer.");
var map = { chars: "letter", words: "word", lines: "line",
letter: "letter", word: "word", line: "line",
sentence: "sentence", paragraph: "paragraph" };
var m = map[mode] || "letter";
var txt = "";
try { txt = L.property("Source Text").valueAtTime(c.time, false).text; } catch (e) {}
if (!txt || !txt.length) return err("Text layer is empty.");
app.beginUndoGroup("Text Exploder");
var made = 0, splitErr = null;
try {
var layers = splitTextLayer(c, L, m);   // proven Text Splitter logic
made = layers ? layers.length : 0;
} catch (e2) { splitErr = e2; }
try { for (var z = c.numLayers; z >= 1; z--) { if (c.layer(z).name === "TEMP_MEASURE") c.layer(z).remove(); } } catch (e3) {}
app.endUndoGroup();
if (splitErr) return err(splitErr.toString());
return ok({ count: made });
},
chooseIconFolder: function () { var f = Folder.selectDialog("Select your icon folder"); if (!f) return err("cancelled"); setS("iconFolder", f.fsName); return ok({ path: f.fsName }); },
listIcons: function () {
var p = getS("iconFolder"); if (!p) return jstr({ ok: true, folder: "", icons: [] });
var fol = new Folder(p); if (!fol.exists) return jstr({ ok: true, folder: p, icons: [] });
var files = fol.getFiles(function (f) { return f instanceof File && /\.(png|jpg|jpeg|svg|gif)$/i.test(f.name); });
var out = [];
for (var i = 0; i < files.length; i++) out.push({ name: decodeURI(files[i].name), path: files[i].fsName });
return jstr({ ok: true, folder: p, icons: out });
},
importIcon: function (path) {
var f = new File(path); if (!f.exists) return err("File not found.");
var item; try { item = app.project.importFile(new ImportOptions(f)); } catch (e) { return err(e.toString()); }
var c = activeComp();
if (c) {
app.beginUndoGroup("Import Icon");
var L = c.layers.add(item);
try { L.property("Transform").property("Position").setValue([c.width / 2, c.height / 2]); } catch (e) {}
app.endUndoGroup();
}
return ok({ name: f.name });
},
choosePresetFolder: function () { var f = Folder.selectDialog("Select your presets (.ffx) folder"); if (!f) return err("cancelled"); setS("presetFolder", f.fsName); return ok({ path: f.fsName }); },
listPresets: function () {
var p = getS("presetFolder"); if (!p) return jstr({ ok: true, folder: "", presets: [] });
var fol = new Folder(p); if (!fol.exists) return jstr({ ok: true, folder: p, presets: [] });
var files = fol.getFiles(function (f) { return f instanceof File && /\.ffx$/i.test(f.name); });
var out = [];
for (var i = 0; i < files.length; i++) out.push({ name: decodeURI(files[i].name).replace(/\.ffx$/i, ""), path: files[i].fsName });
return jstr({ ok: true, folder: p, presets: out });
},
applyPreset: function (path) {
var c = activeComp(); if (!c) return err("Please open a composition first.");
var sel = c.selectedLayers; if (!sel.length) return err("Please select one or more layers.");
var f = new File(path); if (!f.exists) return err("Preset file not found.");
app.beginUndoGroup("Apply Preset");
for (var i = 0; i < sel.length; i++) { try { sel[i].applyPreset(f); } catch (e) {} }
app.endUndoGroup(); return ok({});
},
align: function (mode, toComp) {
var c = activeComp(); if (!c) return err("Please open a composition first.");
var sel = c.selectedLayers; if (!sel.length) return err("Please select one or more layers.");
var t = c.time, b = [];
for (var i = 0; i < sel.length; i++) { try { b.push(layerBounds(sel[i], t)); } catch (e) {} }
if (!b.length) return err("Alignment failed.");
var ref;
if (toComp) ref = { left: 0, top: 0, right: c.width, bottom: c.height, cx: c.width / 2, cy: c.height / 2 };
else {
var minL = b[0].left, minT = b[0].top, maxR = b[0].right, maxB = b[0].bottom;
for (var j = 1; j < b.length; j++) { minL = Math.min(minL, b[j].left); minT = Math.min(minT, b[j].top); maxR = Math.max(maxR, b[j].right); maxB = Math.max(maxB, b[j].bottom); }
ref = { left: minL, top: minT, right: maxR, bottom: maxB, cx: (minL + maxR) / 2, cy: (minT + maxB) / 2 };
}
app.beginUndoGroup("Align " + mode);
var appliedA = 0;
for (var k = 0; k < b.length; k++) {
try {
var L = b[k], p = L.pos.slice(0);
if (mode === "left")    p[0] = ref.left   + (L.anchor[0] - L.rect.left) * L.sx;
if (mode === "right")   p[0] = ref.right  - (L.rect.left + L.rect.width - L.anchor[0]) * L.sx;
if (mode === "hcenter") p[0] = ref.cx     - (L.rect.left + L.rect.width / 2 - L.anchor[0]) * L.sx;
if (mode === "top")     p[1] = ref.top    + (L.anchor[1] - L.rect.top) * L.sy;
if (mode === "bottom")  p[1] = ref.bottom - (L.rect.top + L.rect.height - L.anchor[1]) * L.sy;
if (mode === "vcenter") p[1] = ref.cy     - (L.rect.top + L.rect.height / 2 - L.anchor[1]) * L.sy;
L.layer.property("Transform").property("Position").setValue(p);
appliedA++;
} catch (e) {}   // locked/unsupported layer -> skip, group band rahega
}
app.endUndoGroup();
if (!appliedA) return err("No layers were aligned (locked or unsupported).");
return ok({ count: appliedA });
},
distribute: function (axis) {
var c = activeComp(); if (!c) return err("Please open a composition first.");
var sel = c.selectedLayers; if (sel.length < 3) return err("Please select at least 3 layers.");
var t = c.time, b = [];
for (var i = 0; i < sel.length; i++) { try { b.push(layerBounds(sel[i], t)); } catch (e) {} }
var key = (axis === "h") ? "cx" : "cy";
if (b.length < 3) return err("Please select at least 3 alignable layers (camera, light, and audio layers cannot be distributed).");
b.sort(function (a, bb) { return a[key] - bb[key]; });
var first = b[0][key], last = b[b.length - 1][key], step = (last - first) / (b.length - 1);
app.beginUndoGroup("Distribute");
for (var k = 1; k < b.length - 1; k++) {
try {
var target = first + step * k, L = b[k], p = L.pos.slice(0);
if (axis === "h") p[0] += (target - L.cx); else p[1] += (target - L.cy);
L.layer.property("Transform").property("Position").setValue(p);
} catch (e) {}
}
app.endUndoGroup(); return ok({});
},
bounce: function () {
var c = activeComp(); if (!c) return err("Please open a composition first.");
var sel = c.selectedLayers; if (!sel.length) return err("Please select a layer.");
var EXPR =
"freq = 3;\ndecay = 6;\n\nn = 0;\nif (numKeys > 0) {\n    n = nearestKey(time).index;\n    if (key(n).time > time) { n--; }\n}\nt = (n > 0) ? time - key(n).time : 0;\nif (n > 0) {\n    amp = velocityAtTime(key(n).time - 0.001);\n    w = freq * Math.PI * 2;\n    wave = Math.sin(t * w) / Math.exp(decay * t) / w;\n    value + amp * wave;\n} else {\n    value;\n}";
var any = false, applied = 0;
app.beginUndoGroup("Bounce");
for (var i = 0; i < sel.length; i++) {
var props = sel[i].selectedProperties;
for (var j = 0; j < props.length; j++) {
var pr = props[j];
try {
if (pr.canSetExpression) {
any = true;
pr.expressionEnabled = true;
pr.expression = EXPR;
applied++;
}
} catch (e) {}
}
}
app.endUndoGroup();
if (!any) return err("Please select a property that supports expressions.");
return ok({ count: applied });
},
importImageFile: function (path, center) {
var f = new File(path); if (!f.exists) return err("No image found");
var item; try { item = app.project.importFile(new ImportOptions(f)); } catch (e) { return err(e.toString()); }
var c = activeComp();
if (!c) return ok({ placed: false });
app.beginUndoGroup("Paste Image");
var L = c.layers.add(item);
L.selected = true;
if (center) { try { L.property("Transform").property("Position").setValue([c.width / 2, c.height / 2]); } catch (e) {} }
app.endUndoGroup();
return ok({ placed: true, name: item.name });
},
autoLabel: function () {
var comp = activeComp(); if (!comp) return err("Please open or select an active composition first.");
var selectedLayers = comp.selectedLayers;
if (selectedLayers.length === 0) return err("Please select at least one layer to auto label.");
app.beginUndoGroup("Auto Label Selected Layers");
var labeled = 0;
try {
normalizeLabelMapping(currentLabelMapping);
for (var i = 0; i < selectedLayers.length; i++) {
var layerTypeName = getLayerTypeName(selectedLayers[i]);
if (isKnownAutoLabelLayerType(layerTypeName) !== true || currentLabelMapping[layerTypeName] === undefined || currentLabelMapping[layerTypeName] === null) layerTypeName = "Other";
var labelIndex = currentLabelMapping[layerTypeName];
if (isKnownLabelValue(labelIndex) !== true) labelIndex = currentLabelMapping.Other;
if (isKnownLabelValue(labelIndex) !== true) labelIndex = 0;
selectedLayers[i].label = labelIndex;
labeled++;
}
} catch (e) { app.endUndoGroup(); return err("Could not apply automatic label colors. " + e.toString()); }
app.endUndoGroup();
return ok({ count: labeled });
},
wiggle: function (json) {
var o; try { o = eval("(" + json + ")"); } catch (e) { return err("Invalid wiggle settings."); }
var c = activeComp(); if (!c) return err("Please open a composition.");
var sel = c.selectedLayers;
if (!sel.length) return err("Please select one or more layers.");
var want = o.props || [];
if (!want.length) return err("Please select at least one property.");
var freq = num(o.freq, 2), amp = num(o.amp, 20), cmplx = num(o.cmplx, 3);
var loop = num(o.loop, 5), post = num(o.post, 0), seed = num(o.seed, 1);
var sep = o.sep ? 1 : 0, force = o.force ? 1 : 0;
function num(v, d) { v = parseFloat(v); return isNaN(v) ? d : v; }
var MATCH = { pos: "ADBE Position", scl: "ADBE Scale", rot: "ADBE Rotate Z", opa: "ADBE Opacity", anc: "ADBE Anchor Point" };
var jobs = [], hasExisting = false;
for (var i = 0; i < sel.length; i++) {
var tg = null; try { tg = sel[i].property("ADBE Transform Group"); } catch (e1) {}
if (!tg) continue;
var props = [];
for (var w = 0; w < want.length; w++) {
var mn = MATCH[want[w]]; if (!mn) continue;
var pr = null; try { pr = tg.property(mn); } catch (e2) {}
if (!pr || !pr.canSetExpression) continue;
var existing = false;
try { existing = (pr.expressionEnabled && pr.expression && pr.expression !== ""); } catch (e3) {}
if (existing) hasExisting = true;
props.push(pr);
}
if (props.length) jobs.push({ layer: sel[i], props: props });
}
if (!jobs.length) return err("Please select at least one property.");
if (hasExisting && !force) return ok({ confirm: true });
var N_FREQ = "Wiggle - Frequency", N_AMP = "Wiggle - Amount", N_CMP = "Wiggle - Complexity",
N_LOOP = "Wiggle - Loop Duration", N_POST = "Wiggle - Posterize Time", N_SEED = "Wiggle - Seed",
N_SEP = "Wiggle - Separate XYZ";
function ensureCtl(fx, matchName, name, valMatch, val) {
var e = null; try { e = fx.property(name); } catch (er) {}
if (!e) { e = fx.addProperty(matchName); try { e.name = name; } catch (er1) {} }
try { e.property(valMatch).setValue(val); } catch (er2) { try { e.property(1).setValue(val); } catch (er3) {} }
}
var EXPR =
'var f = effect("' + N_FREQ + '")("Slider");\n' +
'var a = effect("' + N_AMP + '")("Slider");\n' +
'var o = Math.max(1, Math.round(effect("' + N_CMP + '")("Slider")));\n' +
'var L = effect("' + N_LOOP + '")("Slider");\n' +
'var pt = effect("' + N_POST + '")("Slider");\n' +
'var sd = Math.floor(effect("' + N_SEED + '")("Slider"));\n' +
'var sep = 0; try { sep = effect("' + N_SEP + '")("Checkbox"); } catch (e) {}\n' +
'if (pt > 0) posterizeTime(pt);\n' +
'function W(s) {\n' +
'  seedRandom(s, true);\n' +
'  if (L > 0) {\n' +
'    var t = time % L;\n' +
'    var w1 = wiggle(f, a, o, 0.5, t);\n' +
'    var w2 = wiggle(f, a, o, 0.5, t - L);\n' +
'    return linear(t, 0, L, w1, w2);\n' +
'  }\n' +
'  return wiggle(f, a, o);\n' +
'}\n' +
'var res;\n' +
'if (sep == 1 && value instanceof Array) {\n' +
'  res = [];\n' +
'  for (var i = 0; i < value.length; i++) res.push(W(sd + i * 100)[i]);\n' +
'} else res = W(sd);\n' +
'res';
app.beginUndoGroup("Stash Wiggle");
var done = 0, layersDone = 0;
for (var j = 0; j < jobs.length; j++) {
var L = jobs[j].layer, fx = null;
try { fx = L.property("ADBE Effect Parade"); } catch (e4) {}
if (!fx) continue;
try {
ensureCtl(fx, "ADBE Slider Control", N_FREQ, "ADBE Slider Control-0001", freq);
ensureCtl(fx, "ADBE Slider Control", N_AMP, "ADBE Slider Control-0001", amp);
ensureCtl(fx, "ADBE Slider Control", N_CMP, "ADBE Slider Control-0001", cmplx);
ensureCtl(fx, "ADBE Slider Control", N_LOOP, "ADBE Slider Control-0001", loop);
ensureCtl(fx, "ADBE Slider Control", N_POST, "ADBE Slider Control-0001", post);
ensureCtl(fx, "ADBE Slider Control", N_SEED, "ADBE Slider Control-0001", seed);
ensureCtl(fx, "ADBE Checkbox Control", N_SEP, "ADBE Checkbox Control-0001", sep);
layersDone++;
} catch (e5) { continue; }
for (var q = 0; q < jobs[j].props.length; q++) {
try { jobs[j].props[q].expression = EXPR; done++; } catch (e6) {}
}
}
app.endUndoGroup();
if (!done) return err("No properties could be wiggled.");
return ok({ count: done, layers: layersDone });
},
getLabelSettings: function () {
normalizeLabelMapping(currentLabelMapping);
return ok({ types: AUTO_LABEL_LAYER_TYPES, options: LABEL_COLOR_OPTIONS, mapping: currentLabelMapping, defaults: defaultLabelMapping });
},
saveLabelSettings: function (json) {
try {
var m = eval("(" + json + ")");
for (var k in m) { if (m.hasOwnProperty(k)) currentLabelMapping[k] = parseInt(m[k], 10); }
normalizeLabelMapping(currentLabelMapping);
setS("labelMap", jstr(currentLabelMapping));   // persist in plugin preferences (existing storage system)
return ok({});
} catch (e) { return err("Could not save label settings. " + e.toString()); }
},
autoMarker: function (prefixText, markerMode) {
var comp = activeComp(); if (!comp) return err("Please open or select an active composition first.");
var selectedLayers = comp.selectedLayers;
if (selectedLayers.length === 0) return err("Please select at least one layer before adding markers.");
var cleanPrefix = String(prefixText === undefined || prefixText === null ? "" : prefixText).replace(/^\s+|\s+$/g, "");
if (cleanPrefix === "") cleanPrefix = "Scene";
app.beginUndoGroup("Add Scene Markers");
var made = 0;
try {
var sortedLayers = sortLayersByInPoint(selectedLayers);
for (var i = 0; i < sortedLayers.length; i++) {
var markerTime;
if (markerMode === "out") markerTime = sortedLayers[i].outPoint;
else markerTime = sortedLayers[i].inPoint;   // Marker IN uses the layer's visible in point.
var markerValue = new MarkerValue(cleanPrefix + " " + padNumber(i + 1, 2));
comp.markerProperty.setValueAtTime(markerTime, markerValue);
made++;
}
} catch (e) { app.endUndoGroup(); return err("Could not add composition markers. " + e.toString()); }
app.endUndoGroup();
return ok({ count: made });
},
loadFX: function () {
var c = activeComp(); if (!c) return err("Please open a composition first.");
var sel = c.selectedLayers; if (!sel.length) return err("Please select a source layer.");
var src = sel[0];
var fx = null; try { fx = src.property("ADBE Effect Parade"); } catch (e) {}
if (!fx || fx.numProperties === 0) return err("No effects found on the selected layer.");
var indices = [];
try {
var selProps = src.selectedProperties;
for (var i = 0; i < selProps.length; i++) {
var idx = effectAncestorIndex(selProps[i]);
if (idx > 0) { var dup = false; for (var z = 0; z < indices.length; z++) if (indices[z] === idx) dup = true; if (!dup) indices.push(idx); }
}
} catch (e) { indices = []; }
if (indices.length === 0) { for (var n = 1; n <= fx.numProperties; n++) indices.push(n); }   // fallback: saare effects
indices.sort(function (a, b) { return a - b; });   // effect order preserve
var firstKey = null;
for (var k = 0; k < indices.length; k++) firstKey = fxMinKeyTime(fx.property(indices[k]), firstKey);
_fxCache = { layer: src, firstKey: firstKey, indices: indices };
return ok({ effects: indices.length });
},
pasteFX: function () {
if (!_fxCache) return err("No effects have been loaded.");
var src; try { src = _fxCache.layer; var probe = src.name; } catch (e) { _fxCache = null; return err("Source layer no longer exists. Please use Load FX again."); }
var c = activeComp(); if (!c) return err("Please open a composition first.");
var targets = c.selectedLayers; if (!targets.length) return err("Please select one or more target layers.");
app.beginUndoGroup("Paste FX");
var done = 0;
for (var i = 0; i < targets.length; i++) {
var dst = targets[i];
if (sameLayer(dst, src)) continue;
var offset = (_fxCache.firstKey === null) ? 0 : (dst.inPoint - _fxCache.firstKey);
try { copyEffects(src, dst, offset, _fxCache.indices); done++; } catch (e) {}
}
app.endUndoGroup();
return ok({ layers: done });
},
getActivation: function () {
var id = getS("deviceId");
if (!id) { id = "dev-" + (new Date().getTime()) + "-" + Math.floor(Math.random() * 1e9).toString(36); setS("deviceId", id); }
return ok({ email: getS("licEmail"), deviceId: id });
},
saveActivation: function (email) { setS("licEmail", String(email)); setS("licAt", "" + new Date().getTime()); return ok({}); },
clearActivation: function () { setS("licEmail", ""); return ok({}); }
};
})();
