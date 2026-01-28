
import { AppSettings } from '../types';

/**
 * Service to handle AWS S3 compatible uploads.
 * Usually, you would call a Lambda function that returns a Presigned URL
 * or an API Gateway endpoint that proxies to S3.
 */
export const awsService = {
  /**
   * Uploads a file to AWS and returns the public URL.
   */
  async uploadFile(file: File, settings: AppSettings): Promise<string> {
    // FIX: awsEndpoint and awsApiKey are now properly part of the AppSettings interface.
    if (!settings.awsEndpoint) {
      // If no AWS endpoint is provided, we return the local data URL as a fallback.
      // This allows the app to stay functional while offline or during local testing.
      return new Promise((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result as string);
        reader.readAsDataURL(file);
      });
    }

    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('filename', `kitchen_${Date.now()}_${file.name}`);

      const response = await fetch(settings.awsEndpoint, {
        method: 'POST',
        headers: {
          ...(settings.awsApiKey ? { 'x-api-key': settings.awsApiKey } : {})
        },
        body: formData
      });

      if (!response.ok) {
        throw new Error(`AWS Upload failed: ${response.statusText}`);
      }

      const data = await response.json();
      return data.url; // Expected format: { url: "https://your-bucket.s3.amazonaws.com/..." }
    } catch (error) {
      console.error("AWS Service Error:", error);
      throw error;
    }
  }
};
