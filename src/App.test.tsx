// @vitest-environment jsdom
import React from 'react';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { App } from './main';

beforeAll(()=>{
 Object.defineProperty(window,'matchMedia',{value:vi.fn(()=>({matches:true,addEventListener:vi.fn(),removeEventListener:vi.fn()}))});
 vi.stubGlobal('IntersectionObserver',class {observe(){} disconnect(){}});
 Element.prototype.scrollIntoView=vi.fn();
 HTMLDialogElement.prototype.showModal=function(){this.setAttribute('open','');};
 HTMLDialogElement.prototype.close=function(){this.removeAttribute('open');};
});
afterEach(cleanup);
describe('portfolio journeys',()=>{
 it('filters work and restores the full selection',async()=>{
  const user=userEvent.setup();render(<App/>);
  const filters=screen.getByRole('group',{name:'Filter selected work'});
  expect(screen.getAllByRole('button',{name:/Read case study:/})).toHaveLength(3);
  await user.click(within(filters).getByRole('button',{name:'AI systems'}));
  expect(screen.getAllByRole('button',{name:/Read case study:/})).toHaveLength(1);
  expect(screen.getByRole('button',{name:/Read case study: Multi-agent/})).toBeTruthy();
  await user.click(within(filters).getByRole('button',{name:'All work'}));
  expect(screen.getAllByRole('button',{name:/Read case study:/})).toHaveLength(3);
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
 it('expands career entries and links to the provided resume',async()=>{
  const user=userEvent.setup();render(<App/>);
  const bank=screen.getByRole('button',{name:/Fulton Bank/});
  await user.click(bank);expect(bank.getAttribute('aria-expanded')).toBe('true');
  expect(screen.getByText(/Automated workflows for 1M/)).toBeTruthy();
  expect(screen.getByRole('link',{name:/Download resume/i}).getAttribute('href')).toMatch(/Satya_Tadisetti_Resume.pdf$/);
  expect(screen.getByRole('link',{name:/Connect on LinkedIn/}).getAttribute('href')).toBe('https://www.linkedin.com/in/satya-tadisetti-6847b416a/');
 });
 it('switches gallery worlds and opens the currently selected system',async()=>{
  const user=userEvent.setup();render(<App/>);
  await user.click(screen.getByRole('button',{name:'Next project'}));
  expect(screen.getByRole('button',{name:'Preview Equity data platform modernization'}).getAttribute('aria-pressed')).toBe('true');
  await user.click(screen.getByRole('button',{name:'Enter this system'}));
  expect(screen.getByRole('dialog',{name:'Equity data platform modernization'})).toBeTruthy();
 });
 it('supports keyboard exploration of worlds and case-study chapters',async()=>{
  const user=userEvent.setup();render(<App/>);
  const explorer=screen.getByRole('group',{name:'Project model explorer'});
  explorer.focus();await user.keyboard('{ArrowRight}{ArrowRight}');
  expect(screen.getByRole('button',{name:'Preview Multi-agent investment research'}).getAttribute('aria-pressed')).toBe('true');
  await user.click(screen.getByRole('button',{name:'Enter this system'}));
  const challenge=screen.getByRole('tab',{name:'The challenge'});
  challenge.focus();await user.keyboard('{ArrowRight}');
  expect(screen.getByRole('tab',{name:'My contribution'}).getAttribute('aria-selected')).toBe('true');
  expect(screen.getByRole('tabpanel').textContent).toContain('Built a multi-agent research platform');
  await user.keyboard('{End}');
  expect(screen.getByRole('tabpanel').textContent).toContain('1M+ market events');
 });
 it('connects hero exploration to the correct case study',async()=>{
  const user=userEvent.setup();render(<App/>);
  await user.click(screen.getByRole('button',{name:'Intelligence'}));
  expect(screen.getAllByRole('button',{name:/Read case study:/})).toHaveLength(1);
  expect(screen.getByRole('button',{name:/Read case study: Multi-agent/})).toBeTruthy();
 });
});
