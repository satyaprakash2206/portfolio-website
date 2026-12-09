// @vitest-environment jsdom
import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import ScrollStory from './ScrollStory';
import { sceneState, expansionState } from './storyTimeline';

vi.mock('./Network',()=>({default:()=> <div data-testid="scene-placeholder"/>}));
beforeEach(()=>{
 vi.spyOn(window,'requestAnimationFrame').mockImplementation(cb=>{cb(0);return 0;});
 vi.spyOn(window,'scrollTo').mockImplementation(()=>{});
});
afterEach(()=>{cleanup();vi.restoreAllMocks();});
describe('scroll-driven journey',()=>{
 it('reveals data and AI chapters and rewinds to the introduction',()=>{
  render(<ScrollStory reduced={false} choose={vi.fn()}/>);
  const section=screen.getByRole('region',{name:'An interactive journey through my work'});
  const range=5000-window.innerHeight;
  const geometry=vi.spyOn(section,'getBoundingClientRect');
  const scroll=(p:number)=>{geometry.mockReturnValue(new DOMRect(0,-range*p,1200,5000));act(()=>{fireEvent.scroll(window);});};
  scroll(.49);
  expect((section.querySelector('.story-scale') as HTMLElement).style.opacity).toBe('1');
  expect(screen.getByRole('button',{name:'The scale'}).getAttribute('aria-current')).toBe('step');
  scroll(.73);
  expect((section.querySelector('.story-ai') as HTMLElement).style.opacity).toBe('1');
  scroll(.97);
  expect((section.querySelector('.story-impact') as HTMLElement).style.opacity).toBe('1');
  scroll(0);
  expect((section.querySelector('.story-intro') as HTMLElement).style.opacity).toBe('1');
  expect((section.querySelector('.story-ai') as HTMLElement).style.visibility).toBe('hidden');
 });
 it('maps chapter navigation to a native scroll position',()=>{
  render(<ScrollStory reduced={false} choose={vi.fn()}/>);
  const section=screen.getByRole('region',{name:'An interactive journey through my work'});
  Object.defineProperty(section,'offsetHeight',{value:5000});
  fireEvent.click(screen.getByRole('button',{name:'The intelligence'}));
  expect(window.scrollTo).toHaveBeenCalledWith({top:.73*(5000-window.innerHeight),behavior:'smooth'});
 });
 it('skips the long animation for reduced-motion users',()=>{
  const choose=vi.fn();render(<ScrollStory reduced choose={choose}/>);
  expect(screen.queryByLabelText('Story chapters')).toBeNull();
  fireEvent.click(screen.getByRole('button',{name:'Explore my work'}));
  expect(choose).toHaveBeenCalledWith('All work');
 });
 it('inspects each data layer and returns to the raw records',()=>{
  render(<ScrollStory reduced choose={vi.fn()}/>);
  const section=screen.getByRole('region',{name:'An interactive journey through my work'});
  const remix=screen.getByRole('button',{name:'Inspect data layers'});
  expect(section.getAttribute('data-layer')).toBe('0');
  fireEvent.click(remix);expect(section.getAttribute('data-layer')).toBe('1');
  fireEvent.click(remix);expect(section.getAttribute('data-layer')).toBe('2');
  fireEvent.click(remix);expect(section.getAttribute('data-layer')).toBe('0');
 });
 it('expands record panels before fading them and spreads the later systems',()=>{
  expect(expansionState(.02).panelGrowth).toBe(0);
  expect(expansionState(.10).panelGrowth).toBeGreaterThan(expansionState(.04).panelGrowth);
  expect(expansionState(.19).panelGrowth).toBe(1);
  expect(expansionState(.19).panelPresence).toBe(1);
  expect(expansionState(.29).panelPresence).toBe(0);
  expect(expansionState(.62).lakeSpread).toBeGreaterThan(expansionState(.45).lakeSpread);
  expect(expansionState(.84).agentSpread).toBeGreaterThan(expansionState(.7).agentSpread);
  expect(expansionState(1).chartGrowth).toBe(1);
  expect(expansionState(-2)).toEqual(expansionState(0));
  expect(expansionState(3)).toEqual(expansionState(1));
 });
 it('clamps the shader timeline and makes every phase deterministic',()=>{
  expect(sceneState(-1)).toEqual(sceneState(0));
  expect(sceneState(2)).toEqual(sceneState(1));
  expect(sceneState(.28).burst).toBe(0);
  expect(sceneState(.42).burst).toBe(1);
  expect(sceneState(.53).data).toBe(1);
  expect(sceneState(.75).intelligence).toBe(1);
  expect(sceneState(.96).impact).toBe(1);
  for(let p=0;p<=1;p+=.01){for(const value of Object.values(sceneState(p)))expect(value).toBeGreaterThanOrEqual(0);}
 });
});
