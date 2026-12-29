declare module 'virtual:catalog' {
  const catalog: import('./catalog').Catalog
  export default catalog
}

declare module 'virtual:catalog/*' {
  const modules: import('./catalog').ModuleEntry[]
  export default modules
}
