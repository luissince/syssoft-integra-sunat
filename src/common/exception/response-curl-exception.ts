class ResponseCurlException extends Error {
    constructor(
        public cod: string,
        public msg: string,
    ) {
        super(msg);
        this.name = 'ResponseCurlException';
    }
}

export default ResponseCurlException;