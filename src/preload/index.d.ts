export interface ElectronAPI {
    platform: string;
    versions: {
        chrome: string;
        electron: string;
        node: string;
    };
}
declare global {
    interface Window {
        electronAPI: ElectronAPI;
    }
}
