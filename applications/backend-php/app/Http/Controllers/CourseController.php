<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Cache;
use Aws\S3\S3Client;

class CourseController extends Controller
{
    private $s3Client;
    private $region;

    public function __construct()
    {
        $this->region = env('AWS_REGION', 'us-east-1');
        $this->s3Client = new S3Client([
            'version' => 'latest',
            'region' => $this->region
        ]);
    }

    public function index(Request $request)
    {
        $userRegion = $this->detectUserRegion($request);
        
        $courses = Cache::remember("courses_{$userRegion}", 3600, function () use ($userRegion) {
            return DB::table('courses')
                ->where('region', $userRegion)
                ->orWhere('is_global', true)
                ->get();
        });

        return response()->json($courses);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'description' => 'required|string',
            'video_file' => 'required|file|mimes:mp4,mov,avi|max:5242880'
        ]);

        $videoKey = $this->uploadVideo($request->file('video_file'));
        
        $courseId = DB::table('courses')->insertGetId([
            'title' => $validated['title'],
            'description' => $validated['description'],
            'video_key' => $videoKey,
            'is_global' => true,
            'created_at' => now(),
            'updated_at' => now()
        ]);

        $this->triggerVideoProcessing($videoKey, $courseId);

        return response()->json(['id' => $courseId, 'message' => 'Course created'], 201);
    }

    private function detectUserRegion(Request $request): string
    {
        $cloudFrontHeader = $request->header('CloudFront-Viewer-Country');
        return match($cloudFrontHeader) {
            'SA' => 'me-south-1',
            'US' => 'us-east-1',
            default => 'us-east-1'
        };
    }

    private function uploadVideo($file): string
    {
        $key = 'raw-videos/' . uniqid() . '.' . $file->getClientOriginalExtension();
        
        $this->s3Client->putObject([
            'Bucket' => env('S3_BUCKET'),
            'Key' => $key,
            'Body' => fopen($file->getRealPath(), 'r'),
            'ServerSideEncryption' => 'AES256'
        ]);

        return $key;
    }

    private function triggerVideoProcessing(string $videoKey, int $courseId): void
    {
        $sqsClient = new \Aws\Sqs\SqsClient([
            'version' => 'latest',
            'region' => $this->region
        ]);

        $sqsClient->sendMessage([
            'QueueUrl' => env('SQS_VIDEO_QUEUE_URL'),
            'MessageBody' => json_encode([
                'video_key' => $videoKey,
                'course_id' => $courseId,
                'timestamp' => time()
            ])
        ]);
    }
}
