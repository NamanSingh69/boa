const log = (...x) => console.log(x.join(' '));
const it = (name, n = 50) => ({ [Symbol.iterator]: () => { let i = 0; return { next: () => i++ < n ? { value: name + i, done: false } : { value: undefined, done: true }, return() { log('return', name); return {}; } }; } });
const bad = (name) => ({ [Symbol.iterator]: () => ({ next: () => ({ value: name, done: false }), return() { log('return', name); throw 'E' + name; } }) });
const ait = (name, n = 50) => ({ [Symbol.asyncIterator]: () => { let i = 0; return { next: async () => i++ < n ? { value: name + i, done: false } : { value: undefined, done: true }, return: async () => { log('return', name); return {}; } }; } });
