export const isObject = (value: any) => Object.prototype.toString.call(value) === '[object Object]'
export const isArray = (value: any) => Array.isArray(value);
export const isFunction = (value: any) => typeof value === 'function';