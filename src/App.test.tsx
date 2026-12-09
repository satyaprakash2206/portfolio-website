// @vitest-environment jsdom
import React from 'react';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { App } from './main';

beforeAll(()=>{
 Object.defineProperty(window,'matchMedia',{value:vi.fn(()=>({matches:true,addEventListener:vi.fn(),removeEventListener:vi.fn()}))});
 vi.stubGlobal('IntersectionObserver',class {observe(){} unobserve(){} disconnect(){}});
 Element.prototype.scrollIntoView=vi.fn();
 HTMLDialogElement.prototype.showModal=function(){this.setAttribute('open','');};
 HTMLDialogElement.prototype.close=function(){this.removeAttribute('open');};
});
afterEach(cleanup);
describe('portfolio journeys',()=>{
 it('filters planets and restores the full selection',async()=>{
  const user=userEvent.setup();render(<App/>);
  const filters=screen.getByRole('group',{name:'Filter selected work'});
  expect(screen.getAllByRole('button',{name:/Read case study:/})).toHaveLength(3);
  await user.click(within(filters).getByRole('button',{name:'AI systems'}));
  expect(screen.getAllByRole('button',{name:/Read case study:/})).toHaveLength(1);
  expect(screen.getByRole('button',{name:/Read case study: Multi-agent/})).toBeTruthy();
  expect(within(filters).getByRole('button',{name:'AI systems'}).getAttribute('aria-pressed')).toBe('true');
  await user.click(within(filters).getByRole('button',{name:'All work'}));
  expect(screen.getAllByRole('button',{name:/Read case study:/})).toHaveLength(3);
 });
 it('galaxy chips jump to the matching systems',async()=>{
  const user=userEvent.setup();render(<App/>);
  await user.click(screen.getByRole('button',{name:/^Data platforms.*Spark/}));
  expect(screen.getAllByRole('button',{name:/Read case study:/})).toHaveLength(1);
  expect(screen.getByRole('button',{name:/Read case study: Equity/})).toBeTruthy();
 });
 it('explains architecture components and restores dialog trigger focus',async()=>{
  const user=userEvent.setup();render(<App/>);
  const trigger=screen.getByRole('button',{name:/Read case study: Asynchronous/});
  await user.click(trigger);
  const dialog=screen.getByRole('dialog',{name:'Asynchronous investment analysis'});
  await user.click(within(dialog).getByRole('button',{name:'Queue'}));
  expect(within(dialog).getByText('SQS decouples stages so work can be processed asynchronously.')).toBeTruthy();
  await user.click(within(dialog).getByRole('button',{name:'Close case study'}));
  expect(screen.queryByRole('dialog')).toBeNull();expect(document.activeElement).toBe(trigger);
 });
 it('dismisses a case study on the native cancel event',async()=>{
  const user=userEvent.setup();render(<App/>);
  await user.click(screen.getByRole('button',{name:/Read case study: Equity/}));
  fireEvent(screen.getByRole('dialog'),new Event('cancel',{bubbles:false}));
  expect(screen.queryByRole('dialog')).toBeNull();expect(document.body.style.overflow).toBe('');
 });
 it('walks case-study chapters with the keyboard',async()=>{
  const user=userEvent.setup();render(<App/>);
  await user.click(screen.getByRole('button',{name:/Read case study: Multi-agent/}));
  const challenge=screen.getByRole('tab',{name:'The challenge'});
  challenge.focus();await user.keyboard('{ArrowRight}');
  expect(screen.getByRole('tab',{name:'My contribution'}).getAttribute('aria-selected')).toBe('true');
  expect(screen.getByRole('tabpanel').textContent).toContain('Built a multi-agent research platform');
  await user.keyboard('{End}');
  expect(screen.getByRole('tabpanel').textContent).toContain('1M+ market events');
 });
 it('expands trajectory entries and links to the resume and LinkedIn',async()=>{
  const user=userEvent.setup();render(<App/>);
  const bank=screen.getByRole('button',{name:/Fulton Bank/});
  await user.click(bank);expect(bank.getAttribute('aria-expanded')).toBe('true');
  expect(screen.getByText(/Automated workflows for 1M/)).toBeTruthy();
  expect(screen.getByRole('link',{name:/Download resume/i}).getAttribute('href')).toMatch(/Satya_Tadisetti_Resume.pdf$/);
  expect(screen.getByRole('link',{name:/Connect on LinkedIn/}).getAttribute('href')).toBe('https://www.linkedin.com/in/satya-tadisetti-6847b416a/');
 });
 it('stack cards lead to related systems',async()=>{
  const user=userEvent.setup();render(<App/>);
  const card=screen.getByRole('heading',{name:'Intelligence'}).closest('article')!;
  await user.click(within(card).getByRole('button',{name:/Explore related systems/}));
  expect(screen.getByRole('button',{name:/Read case study: Multi-agent/})).toBeTruthy();
  expect(screen.getAllByRole('button',{name:/Read case study:/})).toHaveLength(1);
 });
});
describe('data lake section',()=>{
 it('exposes the real totals to assistive tech',()=>{
  render(<App/>);
  const lake=screen.getByRole('heading',{name:/Every pipeline/}).closest('section')!;
  expect(within(lake).getAllByText('70M+').some(el=>el.className==='sr-only')).toBe(true);
  expect(within(lake).getAllByText('300K+').some(el=>el.className==='sr-only')).toBe(true);
  expect(within(lake).getByRole('img',{name:/glass jar/})).toBeTruthy();
 });
});
