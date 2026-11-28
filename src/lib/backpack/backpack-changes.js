let changeChannel = null;
const handlers = new Set();

const getChannel = () => {
    if (changeChannel) return changeChannel;
    if (typeof BroadcastChannel === 'undefined') return null;
    changeChannel = new BroadcastChannel('backpack-changes');
    changeChannel.addEventListener('message', () => {
        handlers.forEach(handler => handler());
    });
    return changeChannel;
};

export const notifyBackpackChange = () => {
    const channel = getChannel();
    if (!channel) return;
    channel.postMessage('backpack-changes');
};

export const subscribeBackpackChanges = handler => {
    if (typeof handler !== 'function') return () => {};
    const channel = getChannel();
    if (!channel) return () => {};
    handlers.add(handler);
    return () => {
        handlers.delete(handler);
    };
};
