import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
/**
 * The new-session hero seat for the first-step skill-catalog choice: a
 * checkbox beside the agent-preset chip that records, while the session is
 * still blank, whether its first model step injects the skill catalog.
 *
 * The control disappears once a turn has run — the choice only ever governs
 * the first step, and a started session keeps the one it already ran.
 */
import { useEffect, useRef, useState } from 'react';
import css from "./styles.js";
/**
 * Render the hero checkbox, or null when no blank session exists.
 * @param props - composed slot props.
 * @returns the preference control or retry action for this hero's blank Session.
 */
export function SkillCatalogStartSeat({ sessionId, useSession, read, set, t }) {
    const blank = useSession(session => session?.blank === true);
    return sessionId === undefined || !blank
        ? null
        : _jsx(CatalogChoice, { sessionId: sessionId, read: read, set: set, t: t }, sessionId);
}
/** One mounted session owns its pending reads and writes. */
function CatalogChoice({ sessionId, read, set, t }) {
    const [state, setState] = useState({ status: 'loading' });
    const [request, setRequest] = useState(0);
    const live = useRef(false);
    useEffect(() => {
        live.current = true;
        return () => { live.current = false; };
    }, []);
    useEffect(() => {
        let active = true;
        void read(sessionId).then((enabled) => { if (active)
            setState({ status: 'ready', enabled }); }, () => { if (active)
            setState({ status: 'error' }); });
        return () => { active = false; };
    }, [sessionId, read, request]);
    if (state.status === 'error')
        return (_jsxs("span", { className: css.failure, children: [_jsx("span", { role: "alert", children: t('seatError') }), _jsx("button", { type: "button", onClick: () => { setState({ status: 'loading' }); setRequest(value => value + 1); }, children: t('retry') })] }));
    const toggle = () => {
        if (state.status !== 'ready')
            return;
        const enabled = !state.enabled;
        setState({ status: 'saving', enabled });
        void set(sessionId, enabled).then((outcome) => {
            if (!live.current)
                return;
            setState(outcome === 'saved' ? { status: 'ready', enabled } : { status: 'loading' });
        }, () => { if (live.current)
            setState({ status: 'error' }); });
    };
    return (_jsxs("label", { className: css.seat, title: t('seatHint'), "aria-busy": state.status !== 'ready', children: [_jsx("input", { type: "checkbox", className: css.checkbox, checked: 'enabled' in state && state.enabled, disabled: state.status !== 'ready', onChange: toggle }), _jsx("span", { children: t('seatLabel') })] }));
}
//# sourceMappingURL=SkillCatalogStartSeat.js.map