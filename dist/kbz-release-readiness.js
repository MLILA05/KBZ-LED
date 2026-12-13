/* KBZ Phase 31 release evidence model. Compatibility-informed GPL edition.
 * This is a dated development assessment, never a legal or safety approval. */
(function(root,factory){const api=factory();if(typeof window==='undefined'&&typeof module==='object'&&module.exports)module.exports=api;root.KBZReleaseReadiness=api})(globalThis,()=>{
'use strict';
const version='15.0.0', milestone=31, assessed='2026-12-12';
const rows=Object.freeze([
 ['source','Source and existing notices','partial','Phase 27-29 archives hashed; file, function-span and asset inventories updated. Exact upstream 3.13.0 comparison and contributor chain not verified.'],
 ['rights','Closed-source rights','blocked','No separate rights-holder licence or cleared independent implementation. Combined code remains GPL-3.0-or-later.'],
 ['assets','Artwork, fonts and catalogue rights','blocked','Embedded and standalone assets inventoried; origin and redistribution rights not established for all assets.'],
 ['dependencies','Dependencies and third-party binaries','blocked','Lock validation and npm ci workflow added; registry DNS blocked actual lock resolution. Exact Spout binary provenance and resolved licence review incomplete.'],
 ['distribution','Corresponding source distribution','pending','Establish a matching source delivery process and retain applicable licences before distributing binaries.'],
 ['windows','Windows x64 installer','pending','Executable source-launch acceptance harness added; Windows build, install, uninstall and clean-machine tests required.'],
 ['macos','macOS Intel and Apple Silicon','pending','Executable source-launch acceptance harness added; both architectures, installation, signing and notarization unverified.'],
 ['security','Renderer isolation and security','partial','Named IPC and native workers; main window configured with Node integration disabled, context isolation and sandbox enabled. Chromium no-Node tests and simulated preload checks; actual Electron enforcement and security review remain outstanding.'],
 ['native','Physical displays and native output','partial','Browser and simulated IPC tests plus small Linux FFmpeg encoder tests; NDI utility-process protocol tested with a synthetic backend; shared texture transport is tested with synthetic SDKs; real NDI/Spout/Syphon and hardware remain unverified.'],
 ['gpu','Integrated GPU and 3D performance','partial','Bounded master layer cache and viewport transform utilities integrated; local synthetic raster and transport measurements added; native hardware GPU integration, soak and live performance checks remain.'],
 ['recovery','Project storage and recovery','partial','Commit-aware IndexedDB adapter and checkpoint guards; sampled tab-switch and restoration regressions. Persistent IndexedDB and all historical projects unverified.'],
 ['engineering','Engineering and language validation','partial','Sampled routing and safety regressions; manufacturer limits, installation and all translations require independent checks.'],
 ['v152','Requested v15.2 completion','blocked','Outstanding feature, performance, platform and rights gates. Version remains 15.0.0.']
].map(([id,label,status,evidence])=>Object.freeze({id,label,status,evidence})));
const labels=Object.freeze({partial:'PARTIAL',pending:'PENDING',blocked:'BLOCKED'});
function snapshot(){return {format:'KBZ-release-evidence-v1',version,milestone,assessed,license:'GPL-3.0-or-later',developmentOnly:true,technicalIndex:{points:65,maximum:80,percent:81.25,previousPercent:81.25,changePercentagePoints:0,areas:20,method:'Technical migration rubric; not ownership or readiness'},sourceProvenance:'Inventory only; rights review incomplete',nativeAcceptance:'Not verified',hardwareAcceptance:'Not verified',proprietaryClearance:false,releaseApproved:false,assessment:'Dated development assessment; not live verification or release authorization.',gates:rows.map(r=>({...r}))};}
function summary(){return {blocked:rows.filter(r=>r.status==='blocked').length,partial:rows.filter(r=>r.status==='partial').length,pending:rows.filter(r=>r.status==='pending').length,total:rows.length};}
return Object.freeze({version,milestone,assessed,labels,snapshot,summary});
});
