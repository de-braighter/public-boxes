import { TestBed } from '@angular/core/testing';
import { App } from './app';

describe('App', () => {
  it('shows the name of the shop', () => {
    const fixture = TestBed.createComponent(App);
    expect(fixture.nativeElement.querySelector('header')?.textContent).toBe('Shop');
  });
});
