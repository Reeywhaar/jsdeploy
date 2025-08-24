export default class SSHParameters {
    host: string;
    user?: string;
    port?: number;
    constructor(data: {
        host: string;
        user?: string;
        port?: number;
    });
    getCommand(): string;
}
