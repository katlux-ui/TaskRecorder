import { describe, it, beforeAll, afterEach } from 'vitest'
import fs from 'node:fs'
import path from 'node:path'
import { Parser, AstBuilder, GherkinClassicTokenMatcher } from '@cucumber/gherkin'
import { IdGenerator } from '@cucumber/messages'
import { supportCodeLibraryBuilder } from '@cucumber/cucumber'
import { TaskRecorderWorld } from '../features/support/world.js'

// Reset and initialize support code library
supportCodeLibraryBuilder.reset(process.cwd(), IdGenerator.uuid())

// Import step definitions dynamically after reset
await import('../features/step_definitions/task_steps.js')
await import('../features/step_definitions/search_steps.js')
await import('../features/step_definitions/calendar_steps.js')

const supportCodeLibrary = supportCodeLibraryBuilder.finalize()

function parseFeatureFile(filePath: string) {
  const content = fs.readFileSync(filePath, 'utf-8')
  const builder = new AstBuilder(IdGenerator.uuid())
  const matcher = new GherkinClassicTokenMatcher()
  const parser = new Parser(builder, matcher)
  return parser.parse(content)
}

function runStep(world: TaskRecorderWorld, stepText: string) {
  let matchedStep: any = null
  let matchedArgs: any[] = []

  for (const stepDef of supportCodeLibrary.stepDefinitions) {
    const match = stepDef.expression.match(stepText)
    if (match) {
      matchedStep = stepDef
      matchedArgs = match.map((arg: any) => arg.getValue(world))
      break
    }
  }

  if (!matchedStep) {
    throw new Error(`No matching step definition found for: "${stepText}"`)
  }

  return matchedStep.code.apply(world, matchedArgs)
}

describe('Gherkin BDD Feature Suite', () => {
  const featureFiles = [
    path.resolve(process.cwd(), 'features/task_management.feature'),
    path.resolve(process.cwd(), 'features/task_search.feature'),
    path.resolve(process.cwd(), 'features/calendar_navigation.feature')
  ]

  for (const featurePath of featureFiles) {
    const gherkinDoc = parseFeatureFile(featurePath)
    const feature = gherkinDoc.feature
    if (!feature) continue

    describe(`Feature: ${feature.name}`, () => {
      const background = feature.children.find((c: any) => c.background)?.background

      for (const child of feature.children) {
        const scenario = child.scenario
        if (!scenario) continue

        it(`Scenario: ${scenario.name}`, async () => {
          const world = new TaskRecorderWorld({
            attach: () => {},
            log: () => {},
            parameters: {}
          })

          try {
            // Execute Background steps if present
            if (background && background.steps) {
              for (const step of background.steps) {
                await runStep(world, step.text)
              }
            }

            // Execute Scenario steps
            for (const step of scenario.steps) {
              await runStep(world, step.text)
            }
          } finally {
            if (world.wrapper) {
              world.wrapper.unmount()
            }
          }
        })
      }
    })
  }
})
