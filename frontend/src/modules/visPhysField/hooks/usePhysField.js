/** 三维物理场一级状态与Command编排Hook。 */

import { useCallback, useMemo, useState } from 'react';
import { createFieldCommand } from '../model.js';

/** 为所有二级业务提供共享状态和命令入口，不创建第二套全局Store。 */
export default function usePhysField(initialState = {}) {
  const [state, setState] = useState({ connected: false, activeField: null, ...initialState });
  const dispatch = useCallback((action, payload) => {
    const command = createFieldCommand(action, payload);
    setState((current) => ({ ...current, lastCommand: command }));
    return command;
  }, []);
  return useMemo(() => ({ state, dispatch, setState }), [dispatch, state]);
}
