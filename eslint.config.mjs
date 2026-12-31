import next from 'eslint-config-next'
export default [...next, {rules:{
  'react-hooks/set-state-in-effect':'off','react-hooks/refs':'off',
  'react-hooks/purity':'off','react-hooks/immutability':'off',
  'react-hooks/preserve-manual-memoization':'off','react-hooks/static-components':'off',
  'react-hooks/incompatible-library':'off'
}}, {ignores:['src/catalog.ts','public/**','test-results/**']}]
