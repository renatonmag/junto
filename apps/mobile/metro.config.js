const { getDefaultConfig } = require('expo/metro-config')
const { withUniwindConfig } = require('uniwind/metro')

const config = getDefaultConfig(__dirname)
const { resolveRequest } = config.resolver

// Better Auth's server version of this module has an import that Hermes can't
// compile. It has another one for browsers, but Metro doesn't choose it by itself
config.resolver.resolveRequest = (context, moduleName, platform) => {
  const resolve = resolveRequest ?? context.resolveRequest
  if (moduleName !== '@better-auth/core/async_hooks') return resolve(context, moduleName, platform)
  return resolve(
    { ...context, unstable_conditionNames: [...context.unstable_conditionNames, 'browser'] },
    moduleName,
    platform,
  )
}

// Must be the outermost wrapper
module.exports = withUniwindConfig(config, {
  cssEntryFile: './src/global.css',
  dtsFile: './src/uniwind-types.d.ts',
})
