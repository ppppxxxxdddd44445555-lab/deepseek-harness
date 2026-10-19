/** Default product colors remain available without an optional appearance bundle. */
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { bootThemeInjections } from '../src/boot-theme.ts'
import { parseRules } from './stylesheet-scan.ts'

const css = readFileSync(new URL('../src/styles/design-platform.css', import.meta.url), 'utf8')
const inputBar = readFileSync(new URL('../../ui-conversation/src/client/skeleton/InputBar.module.css', import.meta.url), 'utf8')

function palette(selector: string): Map<string, string> {
  return new Map(parseRules(css).filter(rule => rule.selectors.includes(selector)).flatMap(rule => rule.declarations))
}

function contrast(ink: string, paper: string): number {
  const luminance = (hex: string): number => {
    hex = hex.replace(/^#([\da-f])([\da-f])([\da-f])$/i, '#$1$1$2$2$3$3')
    const rgb = hex.slice(1).match(/../g)!.map(value => parseInt(value, 16) / 255)
      .map(value => value <= .04045 ? value / 12.92 : ((value + .055) / 1.055) ** 2.4)
    return .2126 * rgb[0]! + .7152 * rgb[1]! + .0722 * rgb[2]!
  }
  const values = [luminance(ink), luminance(paper)].sort((a, b) => b - a)
  return (values[0]! + .05) / (values[1]! + .05)
}

describe('OLDA default palette', () => {
  for (const [mode, selector, background] of [
    ['light', 'body', '#faf9f5'], ['dark', 'body[data-ds-dark-theme]', '#242422'],
  ] as const) {
    it(`${mode} starts and resets to the product palette with readable labels`, () => {
      const values = palette(selector)
      expect(values.get('--dsw-alias-bg-base')).toBe(background)
      const boot = bootThemeInjections(mode).find(row => row.kind === 'style')!
      expect(boot.text).toContain(`background-color:${background}`)
      for (const token of ['--dsw-alias-label-primary', '--dsw-alias-label-secondary', '--dsw-alias-label-tertiary']) {
        expect(contrast(values.get(token)!, background)).toBeGreaterThanOrEqual(4.5)
      }
      expect(contrast(values.get('--dsw-alias-label-primary-inverted')!, values.get('--dsw-alias-button-primary-fill')!))
        .toBeGreaterThanOrEqual(4.5)
    })
    it(`${mode} keeps the send arrow visible on idle and hover action fills`, () => {
      const values = palette(selector)
      const declarations = new Map(parseRules(inputBar).find(rule => rule.selectors.includes('.primary'))!.declarations)
      const paint = (value: string): string => value.replace(/^var\((--[\w-]+)\)$/, (_expression, token: string) => values.get(token)!)
      const foreground = paint(declarations.get('color')!)
      for (const token of ['--dsw-alias-button-info-fill', '--dsw-alias-button-info-hover']) {
        expect(contrast(foreground, values.get(token)!)).toBeGreaterThanOrEqual(3)
      }
    })
  }
})
