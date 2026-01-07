import * as is from './is';
export function produce(baseState: any, producer: (draftState: any) => void) {
    let proxyState = toProxy(baseState);
    producer(proxyState);
    const internal = proxyState[INTERNAL];
    return internal.mutated ? internal.draftState : internal.baseState;
}
const INTERNAL = Symbol('INTERNAL');
export function toProxy(baseState: any, callParentCopy: any) {
    const keyToProxy: Record<string | symbol, any> = {};
    let internal = {
        baseState,
        draftState: createDraftState(baseState),
        keyToProxy,
        mutated: false
    }
    return new Proxy(baseState, {
        get(target, key) {
            if (key === INTERNAL) {
                return internal;
            }
            let value = target[key];
            if (is.isObject(value) || is.isArray(value)) {
                if (key in keyToProxy) {
                    return keyToProxy[key];
                } else {
                    let proxyValue = toProxy(value, () => {
                        internal.mutated = true;
                        const proxyChild = internal.keyToProxy[key];
                        const { draftState: childDraftState } = proxyChild[INTERNAL];
                        internal.draftState[key] = childDraftState;
                        callParentCopy && callParentCopy();
                    });
                    keyToProxy[key] = proxyValue;
                }
                return keyToProxy[key];
            } else if (is.isFunction(value)) {
                internal.mutated = true;
                internal.draftState[key] = value;
                callParentCopy && callParentCopy();
                return value.bind(internal.draftState);
            }
            return internal.mutated ? internal.draftState[key] : internal.baseState[key];
        },
        set(target: Record<string | symbol, any>, key, value) {
            internal.mutated = true;
            const { draftState } = internal;
            draftState[key] = value;
            callParentCopy && callParentCopy();
            return true;
        }
    })
}
function createDraftState(baseState: any) {
    if (is.isObject(baseState)) {
        return Object.assign({}, baseState);
    } else if (is.isArray(baseState)) {
        return [...baseState];
    } else {
        return baseState;
    }
}