const AWS = require('aws-sdk');
const ffmpeg = require('fluent-ffmpeg');
const fs = require('fs');
const path = require('path');
const promClient = require('prom-client');

const s3 = new AWS.S3();
const sqs = new AWS.SQS();

const register = new promClient.Registry();
promClient.collectDefaultMetrics({ register });

const videoProcessingCounter = new promClient.Counter({
  name: 'video_processing_total',
  help: 'Total number of videos processed',
  labelNames: ['status', 'format']
});
register.registerMetric(videoProcessingCounter);

const QUEUE_URL = process.env.SQS_VIDEO_QUEUE_URL;
const BUCKET_NAME = process.env.S3_BUCKET;

async function pollQueue() {
  while (true) {
    try {
      const messages = await sqs.receiveMessage({
        QueueUrl: QUEUE_URL,
        MaxNumberOfMessages: 1,
        WaitTimeSeconds: 20,
        VisibilityTimeout: 900
      }).promise();

      if (messages.Messages && messages.Messages.length > 0) {
        for (const message of messages.Messages) {
          await processVideoMessage(message);
          await sqs.deleteMessage({
            QueueUrl: QUEUE_URL,
            ReceiptHandle: message.ReceiptHandle
          }).promise();
        }
      }
    } catch (error) {
      console.error('Error polling queue:', error);
      await new Promise(resolve => setTimeout(resolve, 5000));
    }
  }
}

async function processVideoMessage(message) {
  try {
    const { video_key, course_id } = JSON.parse(message.Body);
    const formats = [
      { name: '1080p', width: 1920, height: 1080, bitrate: '5000k' },
      { name: '720p', width: 1280, height: 720, bitrate: '2500k' },
      { name: '480p', width: 854, height: 480, bitrate: '1000k' }
    ];

    const tempDir = `/tmp/${course_id}`;
    if (!fs.existsSync(tempDir)) fs.mkdirSync(tempDir, { recursive: true });

    const inputFile = path.join(tempDir, 'input.mp4');
    await downloadFromS3(video_key, inputFile);

    for (const format of formats) {
      const outputFile = path.join(tempDir, `${format.name}.mp4`);
      await transcodeVideo(inputFile, outputFile, format);
      const outputKey = `processed-videos/${course_id}/${format.name}.mp4`;
      await uploadToS3(outputFile, outputKey);
      videoProcessingCounter.inc({ status: 'success', format: format.name });
    }

    fs.rmSync(tempDir, { recursive: true, force: true });
  } catch (error) {
    console.error('Error processing video:', error);
    videoProcessingCounter.inc({ status: 'error', format: 'unknown' });
    throw error;
  }
}

async function downloadFromS3(key, localPath) {
  const data = await s3.getObject({ Bucket: BUCKET_NAME, Key: key }).promise();
  fs.writeFileSync(localPath, data.Body);
}

async function uploadToS3(localPath, key) {
  const fileContent = fs.readFileSync(localPath);
  await s3.putObject({
    Bucket: BUCKET_NAME,
    Key: key,
    Body: fileContent,
    ContentType: 'video/mp4',
    ServerSideEncryption: 'AES256'
  }).promise();
}

function transcodeVideo(inputPath, outputPath, format) {
  return new Promise((resolve, reject) => {
    ffmpeg(inputPath)
      .size(`${format.width}x${format.height}`)
      .videoBitrate(format.bitrate)
      .audioCodec('aac')
      .videoCodec('libx264')
      .on('end', () => resolve())
      .on('error', (err) => reject(err))
      .save(outputPath);
  });
}

pollQueue();
console.log('Video processing service started');
