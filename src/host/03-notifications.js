// ── notifications ─────────────────────────────────────────────────────────
function pushNotification(kind, title, detail, sessionId) {
  notificationSeq += 1;
  const key = `${kind}|${title}|${detail}|${sessionId || ''}`;
  const now = Date.now();
  if (seenNotifications.has(key)) return;
  seenNotifications.add(key);
  const item = {
    id: `n${notificationSeq}`,
    kind,
    title,
    detail: detail || '',
    sessionId: sessionId || null,
    time: now,
    read: false,
  };
  notifications.unshift(item);
  while (notifications.length > 120) {
    const dropped = notifications.pop();
    if (dropped) seenNotifications.delete(`${dropped.kind}|${dropped.title}|${dropped.detail}|${dropped.sessionId || ''}`);
  }
}

function notificationPayload() {
  const unread = notifications.reduce((count, item) => count + (item.read ? 0 : 1), 0);
  return {
    items: notifications.map((item) => ({
      id: item.id,
      kind: item.kind,
      title: item.title,
      detail: item.detail,
      sessionId: item.sessionId,
      time: item.time,
      read: item.read,
    })),
    unread,
  };
}

function describeError(error) {
  if (!error) return '未知错误';
  if (typeof error === 'string') return error;
  if (error instanceof Error) return error.message;
  if (typeof error.message === 'string') return error.message;
  try {
    return JSON.stringify(error);
  } catch {
    return String(error);
  }
}

function watchNotifications(ctx) {
  const offStatus = ctx.on('api-session/status', (sessionId, running) => {
    const previous = runningSessions.get(sessionId) === true;
    runningSessions.set(sessionId, running === true);
    if (running && !previous) {
      pushNotification('info', '会话开始运行', '助手正在处理这一轮请求。', sessionId);
    } else if (!running && previous) {
      pushNotification('ok', '回合已完成', '会话回到空闲状态，可以继续输入。', sessionId);
    }
  });
  const offApiError = ctx.on('api-session/error', (sessionId, message) => {
    pushNotification('fail', '会话出错', String(message || '运行失败'), sessionId);
  });
  const offAgentError = ctx.on('agent/error', (payload) => {
    const sessionId = payload && payload.agent ? payload.agent.sessionId : null;
    const message = describeError(payload && payload.error);
    pushNotification('fail', '步骤执行失败', message, sessionId);
  });
  const offWorkflow = ctx.on('workflow/end', (info, result) => {
    const name = info && info.name ? info.name : '工作流';
    const stop = result && result.stopReason ? String(result.stopReason) : '';
    const kind = stop && /error|fail|cancel/i.test(stop) ? 'warn' : 'ok';
    pushNotification(kind, `工作流结束 · ${name}`, stop ? `结束原因：${stop}` : '脚本已运行完毕。');
  });
  const offPlugins = ctx.on('plugin-manager/changed', (change) => {
    const action = change && change.action ? String(change.action) : '更新';
    pushNotification('info', '插件配置已更新', `插件管理器完成了一次${action}操作。`);
  });
  return () => {
    offStatus();
    offApiError();
    offAgentError();
    offWorkflow();
    offPlugins();
  };
}

