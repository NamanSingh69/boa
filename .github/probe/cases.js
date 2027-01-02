//# R1 later loop with try, of/of
outer: for (const a of [1]) for (const b of [1]) break outer;
for (const c of [1,2,3]) { try { throw 0 } catch {} log(c) }
//# R2 later throw closes its own generator
function* gen(){ try { yield 1; yield 2 } finally { log('closed gen') } }
function f(){ outer: for (const a of [1]) for (const b of [1]) break outer; for (const c of gen()) throw 1 }
try { f() } catch (e) { log('caught', e) }
//# R3 inner for-in, outer for-of, later try
outer: for (const a of [1]) for (const b in {x:1}) break outer;
for (const c of [1,2,3]) { try { throw 0 } catch {} log(c) }
//# R4 inner for-of, outer for-in, later try
outer: for (const a in {x:1}) for (const b of [1]) break outer;
for (const c of [1,2,3]) { try { throw 0 } catch {} log(c) }
//# R5 both for-in, later try
outer: for (const a in {x:1}) for (const b in {y:1}) break outer;
for (const c of [1,2,3]) { try { throw 0 } catch {} log(c) }
//# R6 while as target, later try
outer: while (true) for (const b of [1]) break outer;
for (const c of [1,2,3]) { try { throw 0 } catch {} log(c) }
//# R7 labelled block as target, later try
outer: { for (const b of [1]) break outer }
for (const c of [1,2,3]) { try { throw 0 } catch {} log(c) }
//# R8 finally in between, later try
outer: for (const a of [1]) { try { for (const b of [1]) { try { break outer } finally { log('f1') } } } finally { log('f2') } }
for (const c of [1,2,3]) { try { throw 0 } catch {} log(c) }
//# R9 both return methods called, of/of
outer: for (const a of it('a')) for (const b of it('b')) break outer;
log('end')
//# R10 return method called, while
outer: while (true) for (const b of it('b')) break outer;
log('end')
//# R11 return method called, block
outer: { for (const b of it('b')) break outer }
log('end')
//# R12 return methods, finally in between
outer: for (const a of it('a')) { try { for (const b of it('b')) { try { break outer } finally { log('f1') } } } finally { log('f2') } }
log('end')
//# B1 switch as target
sw: switch (1) { case 1: for (const b of it('b')) break sw }
for (const c of [1,2,3]) { try { throw 0 } catch {} log(c) }
//# B2 two labels on one loop
x: y: for (const a of it('a')) break x;
for (const c of [1,2,3]) { try { throw 0 } catch {} log(c) }
//# B3 three deep to the middle
for (const z of [1,2]) { mid: for (const a of it('a')) for (const b of it('b')) break mid; log('z', z) }
//# B4 do-while and for as target
x: do { for (const b of it('b')) break x } while (true);
y: for (;;) { for (const b of it('c')) break y }
for (const c of [1,2,3]) { try { throw 0 } catch {} log(c) }
//# B5 block or switch inside of a for-of, the loop goes on
for (const a of it('a', 3)) { l: { break l } switch (1) { case 1: break } m: { switch (1) { case 1: break m } } log(a) }
log('end')
//# B6 block inside of for-of with an inner loop
for (const a of it('a', 2)) { l: { for (const b of it('b')) break l } log(a) }
log('end')
//# B7 break from catch and from finally
x: for (const a of it('a')) for (const b of it('b')) { try { throw 1 } catch { break x } }
y: for (const a of it('c')) for (const b of it('d')) { try { throw 1 } finally { break y } }
for (const c of [1,2,3]) { try { throw 0 } catch {} log(c) }
//# B8 closures in the loop scopes
const fs = []; outer: for (const a of it('a')) { let p = 1; fs.push(() => a + p); for (const b of it('b')) { let q = 2; fs.push(() => a + b + p + q); { let r = 3; fs.push(() => r + q); break outer } } }
log(fs.map(g => g()).join()); const after = 5; log((() => after)())
//# B9 completion value of eval
log((0, eval)("outer: for (const a of [1]) { 5; for (const b of [1]) { 6; break outer } }"));
globalThis.it2 = it; log((0, eval)("outer: for (const a of it2('a')) { 5; for (const b of it2('b')) { 6; break outer } }"));
//# B10 break inside of a function that is called many times
function g(){ outer: for (const a of [1]) for (const b of [1]) break outer; return 1 }
let n = 0; for (const c of [1,2,3]) { n += g(); try { throw 0 } catch {} log(c, n) }
//# B11 20000 labelled breaks in one frame
for (let i = 0; i < 20000; i++) { outer: for (const a of [1]) for (const b of [1]) break outer }
for (const c of [1,2,3]) { try { throw 0 } catch {} log(c) }
//# B12 surrounding loop goes on after the break
for (const z of [1,2,3]) { outer: for (const a of [7]) for (const b of [8]) break outer; try { throw 0 } catch {} log(z) }
//# B13 array pattern after the break
function h(){ outer: for (const a of [1]) for (const b of [1]) break outer; for (const z of [1,2]) { try { const [q] = { [Symbol.iterator]: () => ({ next() { throw 1 } }) } } catch {} log(z) } }
h()
//# G1 generator: break, then return() in a later loop
function* gg(){ outer: for (const a of it('a')) for (const b of it('b')) break outer; for (const c of it('c')) yield c }
const g1 = gg(); g1.next(); log('before'); log(JSON.stringify(g1.return(7)))
//# G2 generator: break, then throw() in a later loop
function* gg(){ outer: for (const a of it('a')) for (const b of it('b')) break outer; for (const c of it('c')) yield c }
const g1 = gg(); g1.next(); try { g1.throw(7) } catch (e) { log('caught', e) }
//# G3 generator return() in nested loops
function* gg(){ for (const a of it('a')) for (const b in {x:1}) for (const c of it('c')) yield c }
const g1 = gg(); g1.next(); log(JSON.stringify(g1.return(7)))
//# G4 generator return() goes to a finally that breaks out
function* gg(){ outer: for (const a of it('a')) for (const b of it('b')) { try { yield 1 } finally { break outer } } yield 2 }
const g1 = gg(); g1.next(); log(JSON.stringify(g1.return(7))); log(JSON.stringify(g1.next()))
//# C1 continue outer, then later try
let i = 0; outer: for (const a of it('a', 2)) { for (const b of it('b')) continue outer }
for (const c of [1,2,3]) { try { throw 0 } catch {} log(c) }
//# C2 continue outer over for-in, while and finally
let i = 0; outer: while (i++ < 2) for (const k in {x:1}) for (const b of it('b')) { try { continue outer } finally { log('f') } }
for (const c of [1,2,3]) { try { throw 0 } catch {} log(c) }
//# C3 continue with two labels
x: y: for (const a of it('a', 2)) for (const b of it('b')) continue x;
for (const c of [1,2,3]) { try { throw 0 } catch {} log(c) }
//# E1 return out of nested loops
function r(){ for (const a of it('a')) for (const k in {x:1}) for (const b of it('b')) return 'r' }
log(r())
//# E2 return overridden by a continue in finally
function r(){ for (const a of it('a', 2)) { try { for (const b of it('b')) return 'r' } finally { continue } } return 'end' }
log(r())
//# E3 return overridden by a break in finally, then later try
function r(){ outer: for (const a of it('a')) { for (const q of it('q')) try { for (const b of it('b')) return 'r' } finally { break outer } } for (const c of [1,2,3]) { try { throw 0 } catch {} log(c) } return 'end' }
log(r())
//# A1 for await in for await
(async () => { outer: for await (const a of ait('a')) for await (const b of ait('b')) break outer; for (const c of [1,2,3]) { try { await Promise.reject(0) } catch {} log(c) } })().catch(e => log('rejected', e))
//# A2 for-of in for await
(async () => { outer: for await (const a of ait('a')) for (const b of it('b')) break outer; for (const c of [1,2,3]) { try { await Promise.reject(0) } catch {} log(c) } })().catch(e => log('rejected', e))
//# A3 for await in for-of
(async () => { outer: for (const a of it('a')) for await (const b of ait('b')) break outer; for (const c of [1,2,3]) { try { await Promise.reject(0) } catch {} log(c) } })().catch(e => log('rejected', e))
//# A4 for await, continue outer and return
(async () => { outer: for await (const a of ait('a', 2)) for await (const b of ait('b')) continue outer; for (const c of [1,2]) { try { await Promise.reject(0) } catch {} log(c) } for await (const a of ait('c')) for (const k in {x:1}) return 'r' })().then(log, e => log('rejected', e))
//# A5 async generator, break then return()
(async () => { async function* ag(){ outer: for await (const a of ait('a')) for (const b of it('b')) break outer; for await (const c of ait('c')) yield c } const g = ag(); await g.next(); log(JSON.stringify(await g.return(7))) })().catch(e => log('rejected', e))
//# T1 throwing return: break, caught inside of the outer loop
outer: for (const a of it('a', 2)) { try { for (const b of bad('b')) break outer } catch (e) { log('caught', e) } }
log('end')
//# T2 throwing return: continue, caught inside of the outer loop
outer: for (const a of it('a', 2)) { try { for (const b of bad('b')) continue outer } catch (e) { log('caught', e) } }
log('end')
//# T3 throwing return: return, caught inside of the outer loop
function r(){ for (const a of it('a', 2)) { try { for (const b of bad('b')) return 'r' } catch (e) { log('caught', e) } } return 'end' }
log(r())
//# T4 throwing return: break, not caught inside
try { outer: for (const a of it('a')) for (const b of bad('b')) break outer } catch (e) { log('caught', e) }
for (const c of [1,2,3]) { try { throw 0 } catch {} log(c) }
//# T5 throwing return: break out of a while, caught inside of it
let i = 0; outer: while (i++ < 2) { try { for (const b of bad('b')) break outer } catch (e) { log('caught', e) } }
log('end')
//# T6 throwing return: break out of a block in a for-of, caught inside
for (const a of it('a', 2)) { l: { try { for (const b of bad('b')) break l } catch (e) { log('caught', e) } } log(a) }
log('end')
//# T7 throwing return: a try inside of the loop does not catch it
outer: { try { for (const b of bad('b')) { try { break outer } catch (e) { log('inner', e) } } } catch (e) { log('outer', e) } }
log('end')
//# T8 throwing return: unlabelled break inside of a for-of, caught
for (const a of it('a', 2)) { try { for (const b of bad('b')) break } catch (e) { log('caught', e) } log(a) }
log('end')
//# T9 return gives no object, break
try { outer: for (const a of it('a')) for (const b of { [Symbol.iterator]: () => ({ next: () => ({ value: 1, done: false }), return: () => 1 }) }) break outer } catch (e) { log(e instanceof TypeError) }
log('end')
//# T10 throwing return, break, caught in the outer loop of two
for (const z of it('z', 2)) { try { outer: for (const a of it('a')) for (const b of bad('b')) break outer } catch (e) { log('caught', e) } log(z) }
log('end')
//# Y1 yield* and finally: order of closing
function* y(){ for (const a of it('a')) { try { yield* [1, 2] } finally { log('f') } } }
const g1 = y(); g1.next(); log(JSON.stringify(g1.return(7)))
//# Y2 yield* and finally that catches inside
function* y(){ for (const a of it('a')) { try { yield* [1, 2] } finally { try { throw 1 } catch {} log('f') } } }
const g1 = y(); g1.next(); log(JSON.stringify(g1.return(7)))
//# Y3 yield* and finally that continues
function* y(){ for (const a of it('a', 2)) { try { yield* [1, 2] } finally { continue } } }
const g1 = y(); g1.next(); log(JSON.stringify(g1.return(7)))
