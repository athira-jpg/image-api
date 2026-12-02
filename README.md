# Image Processing API

A Node.js and TypeScript API that resizes images using [Sharp](https://sharp.pixelplumbing.com/). The API supports image resizing, input validation, and caching of processed images.

## Features

- Resize JPG images to requested dimensions.
- Cache processed images to avoid repeated processing.
- Validate filenames and image dimensions.
- Return appropriate HTTP status codes for invalid requests and missing images.
- Separate application, routing, and image-processing logic.

## Technologies

- Node.js
- TypeScript
- Express
- Sharp
- Jasmine
- SuperTest

## Project Structure

```text
image-api/
├── images/                  # Original source images
├── processed/               # Generated and cached images
├── src/
│   ├── routes/              # API routes
│   ├── services/            # Image processing logic
│   ├── app.ts               # Express application
│   └── server.ts            # Server entry point
├── tests/
│   ├── routes/              # Route integration tests
│   └── services/            # Service unit tests
├── spec/
│   └── support/             # Jasmine configuration
├── package.json
├── tsconfig.json
└── tsconfig.test.json
```

## Installation

Clone the repository and install dependencies:

```bash
npm install
```

## Available Scripts

Build the TypeScript application:

```bash
npm run build
```

Start the server:

```bash
npm start
```

Run the test suite:

```bash
npm test
```

The test command compiles the source and tests before executing Jasmine.

## API Usage

### Resize an Image

**Endpoint:**

```http
GET /api/images
```

**Query parameters:**

| Parameter | Description                    | Example   |
| --------- | ------------------------------ | --------- |
| filename  | Name of the original image     | fjord.jpg |
| width     | Desired image width in pixels  | 300       |
| height    | Desired image height in pixels | 200       |

**Example request:**

```http
GET http://localhost:3000/api/images?filename=fjord.jpg&width=300&height=200
```

The endpoint returns the resized image.

### Example with PowerShell

```powershell
Invoke-WebRequest "http://localhost:3000/api/images?filename=fjord.jpg&width=300&height=200" -OutFile "resized.jpg"
```

## Available Source Images

The original images are stored in the `images/` directory.

Examples:

- encenadaport.jpg
- fjord.jpg
- icelandwaterfall.jpg
- palmtunnel.jpg
- santamonica.jpg

## Error Handling

| HTTP Status | Description                           |
| ----------- | ------------------------------------- |
| 200         | Image successfully processed          |
| 400         | Missing or invalid parameters         |
| 404         | Requested source image does not exist |
| 500         | Unexpected image-processing error     |

## Image Caching

Processed images are saved in the `processed/` directory.

When the same filename and dimensions are requested again, the existing processed image is reused instead of resizing the original image again.

## Testing

The project includes:

- Unit tests for image processing and caching.
- Integration tests for the Express API endpoint.
- Validation tests for missing images, invalid filenames, and invalid dimensions.

Run all tests with:

```bash
npm test
```

## License

See [LICENSE](LICENSE.txt).
