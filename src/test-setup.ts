import '@analogjs/vitest-angular/setup-zone';

import { NgModule } from '@angular/core';
import { getTestBed } from '@angular/core/testing';
import { MATERIAL_SANITY_CHECKS } from '@angular/material/core';
import {
  BrowserDynamicTestingModule,
  platformBrowserDynamicTesting,
} from '@angular/platform-browser-dynamic/testing';

// Material's dev-mode sanity check warns on every component init because the theme
// stylesheet is never loaded into jsdom — silence it for the whole suite.
@NgModule({
  providers: [{ provide: MATERIAL_SANITY_CHECKS, useValue: false }],
})
class DisableMaterialSanityChecks {}

getTestBed().initTestEnvironment(
  [BrowserDynamicTestingModule, DisableMaterialSanityChecks],
  platformBrowserDynamicTesting(),
);
