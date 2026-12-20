-- phpMyAdmin SQL Dump
-- version 5.2.3
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: Dec 01, 2026 at 04:18 PM
-- Server version: 10.11.19-MariaDB
-- PHP Version: 8.5.13

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `atrium_react`
--

-- --------------------------------------------------------

--
-- Table structure for table `applications`
--

CREATE TABLE `applications` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `internship_id` bigint(20) UNSIGNED NOT NULL,
  `user_id` bigint(20) UNSIGNED NOT NULL,
  `status` varchar(255) NOT NULL DEFAULT 'pending',
  `cover_message` text DEFAULT NULL,
  `cv_path` varchar(255) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `applications`
--

INSERT INTO `applications` (`id`, `internship_id`, `user_id`, `status`, `cover_message`, `cv_path`, `created_at`, `updated_at`) VALUES
(1, 1, 4, 'pending', 'Hello, I am following the Modern Web Development course and I would love to join your team for the summer.', NULL, '2026-12-01 13:38:05', '2026-12-01 13:38:05'),
(2, 2, 5, 'accepted', 'I enjoy working with data and I am halfway through the Python course.', NULL, '2026-12-01 13:38:06', '2026-12-01 13:38:06'),
(3, 3, 6, 'pending', 'I am interested in user research and would like to learn from your team.', NULL, '2026-12-01 13:38:06', '2026-12-01 13:38:06');

-- --------------------------------------------------------

--
-- Table structure for table `application_messages`
--

CREATE TABLE `application_messages` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `application_id` bigint(20) UNSIGNED NOT NULL,
  `user_id` bigint(20) UNSIGNED NOT NULL,
  `body` text NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `application_messages`
--

INSERT INTO `application_messages` (`id`, `application_id`, `user_id`, `body`, `created_at`, `updated_at`) VALUES
(1, 1, 2, 'Thanks Lina! Could you share a link to a project you built?', '2026-12-01 13:38:06', '2026-12-01 13:38:06'),
(2, 1, 4, 'Of course, I will send my portfolio link this evening.', '2026-12-01 13:38:06', '2026-12-01 13:38:06');

-- --------------------------------------------------------

--
-- Table structure for table `cache`
--

CREATE TABLE `cache` (
  `key` varchar(255) NOT NULL,
  `value` mediumtext NOT NULL,
  `expiration` bigint(20) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `cache`
--

INSERT INTO `cache` (`key`, `value`, `expiration`) VALUES
('laravel-cache-902ba3cda1883801594b6e1b452790cc53948fda', 'i:2;', 1796137548),
('laravel-cache-902ba3cda1883801594b6e1b452790cc53948fda:timer', 'i:1796137548;', 1796137548),
('laravel-cache-assistant:7:20261201', 'i:3;', 1796169600);

-- --------------------------------------------------------

--
-- Table structure for table `cache_locks`
--

CREATE TABLE `cache_locks` (
  `key` varchar(255) NOT NULL,
  `owner` varchar(255) NOT NULL,
  `expiration` bigint(20) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `courses`
--

CREATE TABLE `courses` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `teacher_id` bigint(20) UNSIGNED NOT NULL,
  `title` varchar(255) NOT NULL,
  `category` varchar(255) NOT NULL,
  `level` varchar(255) NOT NULL,
  `lessons` smallint(5) UNSIGNED NOT NULL DEFAULT 0,
  `description` text NOT NULL,
  `status` varchar(255) NOT NULL DEFAULT 'pending',
  `cover_path` varchar(255) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `courses`
--

INSERT INTO `courses` (`id`, `teacher_id`, `title`, `category`, `level`, `lessons`, `description`, `status`, `cover_path`, `created_at`, `updated_at`) VALUES
(1, 2, 'Modern Web Development', 'Tech', 'Intermediate', 6, 'HTML, CSS, JavaScript and component thinking, built around real projects.', 'published', NULL, '2026-12-01 13:38:01', '2026-12-01 13:38:01'),
(2, 3, 'Data Analysis with Python', 'Data', 'Beginner', 6, 'Clean, explore and present data with pandas and clear charts.', 'published', NULL, '2026-12-01 13:38:01', '2026-12-01 13:38:02'),
(3, 3, 'UX Design Foundations', 'Design', 'Beginner', 6, 'Research, flows and wireframes: design products people can actually use.', 'published', NULL, '2026-12-01 13:38:02', '2026-12-01 13:38:02'),
(4, 2, 'Project Management Essentials', 'Business', 'Beginner', 6, 'Plan, estimate and deliver work with agile and classic methods.', 'published', NULL, '2026-12-01 13:38:02', '2026-12-01 13:38:02'),
(5, 2, 'Machine Learning in Practice', 'Data', 'Advanced', 6, 'From features to deployment: models that survive contact with real data.', 'published', NULL, '2026-12-01 13:38:02', '2026-12-01 13:38:03'),
(6, 3, 'Cybersecurity Fundamentals', 'Tech', 'Beginner', 6, 'Threat models, secure habits and the basics of defending a small system.', 'published', NULL, '2026-12-01 13:38:03', '2026-12-01 14:11:20'),
(7, 8, 'test', 'Tech', 'Beginner', 1, 'test', 'published', NULL, '2026-12-01 13:55:58', '2026-12-01 14:11:21');

-- --------------------------------------------------------

--
-- Table structure for table `course_questions`
--

CREATE TABLE `course_questions` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `course_id` bigint(20) UNSIGNED NOT NULL,
  `user_id` bigint(20) UNSIGNED NOT NULL,
  `body` text NOT NULL,
  `answer` text DEFAULT NULL,
  `answered_by` bigint(20) UNSIGNED DEFAULT NULL,
  `answered_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `enrollments`
--

CREATE TABLE `enrollments` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `user_id` bigint(20) UNSIGNED NOT NULL,
  `course_id` bigint(20) UNSIGNED NOT NULL,
  `progress` tinyint(3) UNSIGNED NOT NULL DEFAULT 0,
  `completed_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `enrollments`
--

INSERT INTO `enrollments` (`id`, `user_id`, `course_id`, `progress`, `completed_at`, `created_at`, `updated_at`) VALUES
(1, 4, 1, 67, NULL, '2026-12-01 13:38:04', '2026-12-01 13:38:04'),
(2, 4, 3, 33, NULL, '2026-12-01 13:38:04', '2026-12-01 13:38:05'),
(3, 5, 1, 83, NULL, '2026-12-01 13:38:04', '2026-12-01 13:38:04'),
(4, 5, 2, 33, NULL, '2026-12-01 13:38:04', '2026-12-01 13:38:04'),
(5, 6, 2, 17, NULL, '2026-12-01 13:38:04', '2026-12-01 13:38:05'),
(6, 6, 4, 100, '2026-12-01 14:38:05', '2026-12-01 13:38:04', '2026-12-01 13:38:05'),
(7, 7, 2, 0, NULL, '2026-12-01 14:02:50', '2026-12-01 14:02:50');

-- --------------------------------------------------------

--
-- Table structure for table `failed_jobs`
--

CREATE TABLE `failed_jobs` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `uuid` varchar(255) NOT NULL,
  `connection` varchar(255) NOT NULL,
  `queue` varchar(255) NOT NULL,
  `payload` longtext NOT NULL,
  `exception` longtext NOT NULL,
  `failed_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `internships`
--

CREATE TABLE `internships` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `posted_by` bigint(20) UNSIGNED NOT NULL,
  `title` varchar(255) NOT NULL,
  `company` varchar(255) NOT NULL,
  `location` varchar(255) NOT NULL,
  `mode` varchar(255) NOT NULL,
  `duration` varchar(255) NOT NULL,
  `skills` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`skills`)),
  `description` text NOT NULL,
  `status` varchar(255) NOT NULL DEFAULT 'pending',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `internships`
--

INSERT INTO `internships` (`id`, `posted_by`, `title`, `company`, `location`, `mode`, `duration`, `skills`, `description`, `status`, `created_at`, `updated_at`) VALUES
(1, 2, 'Frontend Developer Intern', 'Northwind Studio', 'Remote', 'Remote', '3 months', '[\"JavaScript\",\"CSS\",\"Git\"]', 'Build interface components for a design-led product team and ship weekly.', 'open', '2026-12-01 13:38:05', '2026-12-01 13:38:05'),
(2, 3, 'Data Analyst Intern', 'Helix Analytics', 'Paris', 'Hybrid', '6 months', '[\"Python\",\"SQL\",\"Statistics\"]', 'Support the analytics team with dashboards, data cleaning and reporting.', 'open', '2026-12-01 13:38:05', '2026-12-01 13:38:05'),
(3, 3, 'UX Research Intern', 'Lumen Labs', 'Remote', 'Remote', '4 months', '[\"Interviews\",\"Figma\"]', 'Plan and run user interviews, then turn findings into clear recommendations.', 'open', '2026-12-01 13:38:05', '2026-12-01 13:38:05'),
(4, 2, 'Marketing Intern', 'Orbit Media', 'Lyon', 'On-site', '3 months', '[\"Copywriting\",\"Analytics\"]', 'Help run campaigns across email and social, and report on what worked.', 'open', '2026-12-01 13:38:05', '2026-12-01 13:38:05'),
(5, 2, 'Cloud Support Intern', 'Skyline Systems', 'Lille', 'Hybrid', '5 months', '[\"Linux\",\"Networking\"]', 'Assist the support team with tickets, monitoring and documentation.', 'open', '2026-12-01 13:38:05', '2026-12-01 14:11:23');

-- --------------------------------------------------------

--
-- Table structure for table `jobs`
--

CREATE TABLE `jobs` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `queue` varchar(255) NOT NULL,
  `payload` longtext NOT NULL,
  `attempts` smallint(5) UNSIGNED NOT NULL,
  `reserved_at` int(10) UNSIGNED DEFAULT NULL,
  `available_at` int(10) UNSIGNED NOT NULL,
  `created_at` int(10) UNSIGNED NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `job_batches`
--

CREATE TABLE `job_batches` (
  `id` varchar(255) NOT NULL,
  `name` varchar(255) NOT NULL,
  `total_jobs` int(11) NOT NULL,
  `pending_jobs` int(11) NOT NULL,
  `failed_jobs` int(11) NOT NULL,
  `failed_job_ids` longtext NOT NULL,
  `options` mediumtext DEFAULT NULL,
  `cancelled_at` int(11) DEFAULT NULL,
  `created_at` int(11) NOT NULL,
  `finished_at` int(11) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `lessons`
--

CREATE TABLE `lessons` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `course_id` bigint(20) UNSIGNED NOT NULL,
  `title` varchar(255) NOT NULL,
  `position` smallint(5) UNSIGNED NOT NULL DEFAULT 1,
  `content` text DEFAULT NULL,
  `video_url` varchar(255) DEFAULT NULL,
  `pdf_path` varchar(255) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `lessons`
--

INSERT INTO `lessons` (`id`, `course_id`, `title`, `position`, `content`, `video_url`, `pdf_path`, `created_at`, `updated_at`) VALUES
(1, 1, 'Introduction and goals', 1, 'Introduction and goals in \"Modern Web Development\".\n\nThis is sample lesson text. Replace it with your own content, add a video link or attach a PDF from the teacher\'s Lessons page.', NULL, NULL, '2026-12-01 13:38:01', '2026-12-01 13:38:01'),
(2, 1, 'Core concepts', 2, 'Core concepts in \"Modern Web Development\".\n\nThis is sample lesson text. Replace it with your own content, add a video link or attach a PDF from the teacher\'s Lessons page.', NULL, NULL, '2026-12-01 13:38:01', '2026-12-01 13:38:01'),
(3, 1, 'Hands-on exercise', 3, 'Hands-on exercise in \"Modern Web Development\".\n\nThis is sample lesson text. Replace it with your own content, add a video link or attach a PDF from the teacher\'s Lessons page.', NULL, NULL, '2026-12-01 13:38:01', '2026-12-01 13:38:01'),
(4, 1, 'Common mistakes', 4, 'Common mistakes in \"Modern Web Development\".\n\nThis is sample lesson text. Replace it with your own content, add a video link or attach a PDF from the teacher\'s Lessons page.', NULL, NULL, '2026-12-01 13:38:01', '2026-12-01 13:38:01'),
(5, 1, 'Project walkthrough', 5, 'Project walkthrough in \"Modern Web Development\".\n\nThis is sample lesson text. Replace it with your own content, add a video link or attach a PDF from the teacher\'s Lessons page.', NULL, NULL, '2026-12-01 13:38:01', '2026-12-01 13:38:01'),
(6, 1, 'Wrap-up and next steps', 6, 'Wrap-up and next steps in \"Modern Web Development\".\n\nThis is sample lesson text. Replace it with your own content, add a video link or attach a PDF from the teacher\'s Lessons page.', NULL, NULL, '2026-12-01 13:38:01', '2026-12-01 13:38:01'),
(7, 2, 'Introduction and goals', 1, 'Introduction and goals in \"Data Analysis with Python\".\n\nThis is sample lesson text. Replace it with your own content, add a video link or attach a PDF from the teacher\'s Lessons page.', NULL, NULL, '2026-12-01 13:38:01', '2026-12-01 13:38:01'),
(8, 2, 'Core concepts', 2, 'Core concepts in \"Data Analysis with Python\".\n\nThis is sample lesson text. Replace it with your own content, add a video link or attach a PDF from the teacher\'s Lessons page.', NULL, NULL, '2026-12-01 13:38:01', '2026-12-01 13:38:01'),
(9, 2, 'Hands-on exercise', 3, 'Hands-on exercise in \"Data Analysis with Python\".\n\nThis is sample lesson text. Replace it with your own content, add a video link or attach a PDF from the teacher\'s Lessons page.', NULL, NULL, '2026-12-01 13:38:01', '2026-12-01 13:38:01'),
(10, 2, 'Common mistakes', 4, 'Common mistakes in \"Data Analysis with Python\".\n\nThis is sample lesson text. Replace it with your own content, add a video link or attach a PDF from the teacher\'s Lessons page.', NULL, NULL, '2026-12-01 13:38:02', '2026-12-01 13:38:02'),
(11, 2, 'Project walkthrough', 5, 'Project walkthrough in \"Data Analysis with Python\".\n\nThis is sample lesson text. Replace it with your own content, add a video link or attach a PDF from the teacher\'s Lessons page.', NULL, NULL, '2026-12-01 13:38:02', '2026-12-01 13:38:02'),
(12, 2, 'Wrap-up and next steps', 6, 'Wrap-up and next steps in \"Data Analysis with Python\".\n\nThis is sample lesson text. Replace it with your own content, add a video link or attach a PDF from the teacher\'s Lessons page.', NULL, NULL, '2026-12-01 13:38:02', '2026-12-01 13:38:02'),
(13, 3, 'Introduction and goals', 1, 'Introduction and goals in \"UX Design Foundations\".\n\nThis is sample lesson text. Replace it with your own content, add a video link or attach a PDF from the teacher\'s Lessons page.', NULL, NULL, '2026-12-01 13:38:02', '2026-12-01 13:38:02'),
(14, 3, 'Core concepts', 2, 'Core concepts in \"UX Design Foundations\".\n\nThis is sample lesson text. Replace it with your own content, add a video link or attach a PDF from the teacher\'s Lessons page.', NULL, NULL, '2026-12-01 13:38:02', '2026-12-01 13:38:02'),
(15, 3, 'Hands-on exercise', 3, 'Hands-on exercise in \"UX Design Foundations\".\n\nThis is sample lesson text. Replace it with your own content, add a video link or attach a PDF from the teacher\'s Lessons page.', NULL, NULL, '2026-12-01 13:38:02', '2026-12-01 13:38:02'),
(16, 3, 'Common mistakes', 4, 'Common mistakes in \"UX Design Foundations\".\n\nThis is sample lesson text. Replace it with your own content, add a video link or attach a PDF from the teacher\'s Lessons page.', NULL, NULL, '2026-12-01 13:38:02', '2026-12-01 13:38:02'),
(17, 3, 'Project walkthrough', 5, 'Project walkthrough in \"UX Design Foundations\".\n\nThis is sample lesson text. Replace it with your own content, add a video link or attach a PDF from the teacher\'s Lessons page.', NULL, NULL, '2026-12-01 13:38:02', '2026-12-01 13:38:02'),
(18, 3, 'Wrap-up and next steps', 6, 'Wrap-up and next steps in \"UX Design Foundations\".\n\nThis is sample lesson text. Replace it with your own content, add a video link or attach a PDF from the teacher\'s Lessons page.', NULL, NULL, '2026-12-01 13:38:02', '2026-12-01 13:38:02'),
(19, 4, 'Introduction and goals', 1, 'Introduction and goals in \"Project Management Essentials\".\n\nThis is sample lesson text. Replace it with your own content, add a video link or attach a PDF from the teacher\'s Lessons page.', NULL, NULL, '2026-12-01 13:38:02', '2026-12-01 13:38:02'),
(20, 4, 'Core concepts', 2, 'Core concepts in \"Project Management Essentials\".\n\nThis is sample lesson text. Replace it with your own content, add a video link or attach a PDF from the teacher\'s Lessons page.', NULL, NULL, '2026-12-01 13:38:02', '2026-12-01 13:38:02'),
(21, 4, 'Hands-on exercise', 3, 'Hands-on exercise in \"Project Management Essentials\".\n\nThis is sample lesson text. Replace it with your own content, add a video link or attach a PDF from the teacher\'s Lessons page.', NULL, NULL, '2026-12-01 13:38:02', '2026-12-01 13:38:02'),
(22, 4, 'Common mistakes', 4, 'Common mistakes in \"Project Management Essentials\".\n\nThis is sample lesson text. Replace it with your own content, add a video link or attach a PDF from the teacher\'s Lessons page.', NULL, NULL, '2026-12-01 13:38:02', '2026-12-01 13:38:02'),
(23, 4, 'Project walkthrough', 5, 'Project walkthrough in \"Project Management Essentials\".\n\nThis is sample lesson text. Replace it with your own content, add a video link or attach a PDF from the teacher\'s Lessons page.', NULL, NULL, '2026-12-01 13:38:02', '2026-12-01 13:38:02'),
(24, 4, 'Wrap-up and next steps', 6, 'Wrap-up and next steps in \"Project Management Essentials\".\n\nThis is sample lesson text. Replace it with your own content, add a video link or attach a PDF from the teacher\'s Lessons page.', NULL, NULL, '2026-12-01 13:38:02', '2026-12-01 13:38:02'),
(25, 5, 'Introduction and goals', 1, 'Introduction and goals in \"Machine Learning in Practice\".\n\nThis is sample lesson text. Replace it with your own content, add a video link or attach a PDF from the teacher\'s Lessons page.', NULL, NULL, '2026-12-01 13:38:03', '2026-12-01 13:38:03'),
(26, 5, 'Core concepts', 2, 'Core concepts in \"Machine Learning in Practice\".\n\nThis is sample lesson text. Replace it with your own content, add a video link or attach a PDF from the teacher\'s Lessons page.', NULL, NULL, '2026-12-01 13:38:03', '2026-12-01 13:38:03'),
(27, 5, 'Hands-on exercise', 3, 'Hands-on exercise in \"Machine Learning in Practice\".\n\nThis is sample lesson text. Replace it with your own content, add a video link or attach a PDF from the teacher\'s Lessons page.', NULL, NULL, '2026-12-01 13:38:03', '2026-12-01 13:38:03'),
(28, 5, 'Common mistakes', 4, 'Common mistakes in \"Machine Learning in Practice\".\n\nThis is sample lesson text. Replace it with your own content, add a video link or attach a PDF from the teacher\'s Lessons page.', NULL, NULL, '2026-12-01 13:38:03', '2026-12-01 13:38:03'),
(29, 5, 'Project walkthrough', 5, 'Project walkthrough in \"Machine Learning in Practice\".\n\nThis is sample lesson text. Replace it with your own content, add a video link or attach a PDF from the teacher\'s Lessons page.', NULL, NULL, '2026-12-01 13:38:03', '2026-12-01 13:38:03'),
(30, 5, 'Wrap-up and next steps', 6, 'Wrap-up and next steps in \"Machine Learning in Practice\".\n\nThis is sample lesson text. Replace it with your own content, add a video link or attach a PDF from the teacher\'s Lessons page.', NULL, NULL, '2026-12-01 13:38:03', '2026-12-01 13:38:03'),
(31, 6, 'Introduction and goals', 1, 'Introduction and goals in \"Cybersecurity Fundamentals\".\n\nThis is sample lesson text. Replace it with your own content, add a video link or attach a PDF from the teacher\'s Lessons page.', NULL, NULL, '2026-12-01 13:38:03', '2026-12-01 13:38:03'),
(32, 6, 'Core concepts', 2, 'Core concepts in \"Cybersecurity Fundamentals\".\n\nThis is sample lesson text. Replace it with your own content, add a video link or attach a PDF from the teacher\'s Lessons page.', NULL, NULL, '2026-12-01 13:38:03', '2026-12-01 13:38:03'),
(33, 6, 'Hands-on exercise', 3, 'Hands-on exercise in \"Cybersecurity Fundamentals\".\n\nThis is sample lesson text. Replace it with your own content, add a video link or attach a PDF from the teacher\'s Lessons page.', NULL, NULL, '2026-12-01 13:38:03', '2026-12-01 13:38:03'),
(34, 6, 'Common mistakes', 4, 'Common mistakes in \"Cybersecurity Fundamentals\".\n\nThis is sample lesson text. Replace it with your own content, add a video link or attach a PDF from the teacher\'s Lessons page.', NULL, NULL, '2026-12-01 13:38:03', '2026-12-01 13:38:03'),
(35, 6, 'Project walkthrough', 5, 'Project walkthrough in \"Cybersecurity Fundamentals\".\n\nThis is sample lesson text. Replace it with your own content, add a video link or attach a PDF from the teacher\'s Lessons page.', NULL, NULL, '2026-12-01 13:38:03', '2026-12-01 13:38:03'),
(36, 6, 'Wrap-up and next steps', 6, 'Wrap-up and next steps in \"Cybersecurity Fundamentals\".\n\nThis is sample lesson text. Replace it with your own content, add a video link or attach a PDF from the teacher\'s Lessons page.', NULL, NULL, '2026-12-01 13:38:03', '2026-12-01 13:38:03'),
(37, 7, 'test', 1, 'test', NULL, NULL, '2026-12-01 13:56:25', '2026-12-01 13:56:25');

-- --------------------------------------------------------

--
-- Table structure for table `lesson_completions`
--

CREATE TABLE `lesson_completions` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `lesson_id` bigint(20) UNSIGNED NOT NULL,
  `user_id` bigint(20) UNSIGNED NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `lesson_completions`
--

INSERT INTO `lesson_completions` (`id`, `lesson_id`, `user_id`, `created_at`, `updated_at`) VALUES
(1, 1, 4, '2026-12-01 13:38:04', '2026-12-01 13:38:04'),
(2, 2, 4, '2026-12-01 13:38:04', '2026-12-01 13:38:04'),
(3, 3, 4, '2026-12-01 13:38:04', '2026-12-01 13:38:04'),
(4, 4, 4, '2026-12-01 13:38:04', '2026-12-01 13:38:04'),
(5, 13, 4, '2026-12-01 13:38:04', '2026-12-01 13:38:04'),
(6, 14, 4, '2026-12-01 13:38:04', '2026-12-01 13:38:04'),
(7, 1, 5, '2026-12-01 13:38:04', '2026-12-01 13:38:04'),
(8, 2, 5, '2026-12-01 13:38:04', '2026-12-01 13:38:04'),
(9, 3, 5, '2026-12-01 13:38:04', '2026-12-01 13:38:04'),
(10, 4, 5, '2026-12-01 13:38:04', '2026-12-01 13:38:04'),
(11, 5, 5, '2026-12-01 13:38:04', '2026-12-01 13:38:04'),
(12, 7, 5, '2026-12-01 13:38:04', '2026-12-01 13:38:04'),
(13, 8, 5, '2026-12-01 13:38:04', '2026-12-01 13:38:04'),
(14, 7, 6, '2026-12-01 13:38:04', '2026-12-01 13:38:04'),
(15, 19, 6, '2026-12-01 13:38:04', '2026-12-01 13:38:04'),
(16, 20, 6, '2026-12-01 13:38:04', '2026-12-01 13:38:04'),
(17, 21, 6, '2026-12-01 13:38:04', '2026-12-01 13:38:04'),
(18, 22, 6, '2026-12-01 13:38:04', '2026-12-01 13:38:04'),
(19, 23, 6, '2026-12-01 13:38:04', '2026-12-01 13:38:04'),
(20, 24, 6, '2026-12-01 13:38:04', '2026-12-01 13:38:04');

-- --------------------------------------------------------

--
-- Table structure for table `migrations`
--

CREATE TABLE `migrations` (
  `id` int(10) UNSIGNED NOT NULL,
  `migration` varchar(255) NOT NULL,
  `batch` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `migrations`
--

INSERT INTO `migrations` (`id`, `migration`, `batch`) VALUES
(1, '0001_01_01_000000_create_users_table', 1),
(2, '0001_01_01_000001_create_cache_table', 1),
(3, '0001_01_01_000002_create_jobs_table', 1),
(4, '2026_11_08_000001_add_role_to_users_table', 1),
(5, '2026_11_08_000002_create_courses_table', 1),
(6, '2026_11_08_000003_create_internships_table', 1),
(7, '2026_11_08_000004_create_lessons_table', 1),
(8, '2026_11_08_000005_create_reviews_and_messages_tables', 1),
(9, '2026_11_14_000001_add_avatar_to_users_table', 2),
(10, '2026_11_15_000001_add_quizzes_questions_covers_notifications', 3);

-- --------------------------------------------------------

--
-- Table structure for table `notifications`
--

CREATE TABLE `notifications` (
  `id` char(36) NOT NULL,
  `type` varchar(255) NOT NULL,
  `notifiable_type` varchar(255) NOT NULL,
  `notifiable_id` bigint(20) UNSIGNED NOT NULL,
  `data` text NOT NULL,
  `read_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `notifications`
--

INSERT INTO `notifications` (`id`, `type`, `notifiable_type`, `notifiable_id`, `data`, `read_at`, `created_at`, `updated_at`) VALUES
('0c82d1c8-981f-4f8e-a54f-ffcb2efff695', 'App\\Notifications\\Notice', 'App\\Models\\User', 3, '{\"title\":\"Your course was approved\",\"body\":\"\\\"Cybersecurity Fundamentals\\\" is now public in the catalog.\",\"url\":\"http:\\/\\/127.0.0.1:8000\\/teacher\\/courses\"}', NULL, '2026-12-01 14:11:20', '2026-12-01 14:11:20'),
('13366d81-9446-4ba8-ad94-147201547065', 'App\\Notifications\\Notice', 'App\\Models\\User', 8, '{\"title\":\"Your course was approved\",\"body\":\"\\\"test\\\" is now public in the catalog.\",\"url\":\"http:\\/\\/127.0.0.1:8000\\/teacher\\/courses\"}', NULL, '2026-12-01 14:11:22', '2026-12-01 14:11:22'),
('1e1fcc12-bd77-4eef-b2b0-806979780776', 'App\\Notifications\\Notice', 'App\\Models\\User', 2, '{\"title\":\"Your offer was approved\",\"body\":\"\\\"Cloud Support Intern\\\" is now open for applications.\",\"url\":\"http:\\/\\/127.0.0.1:8000\\/teacher\\/offers\"}', NULL, '2026-12-01 14:11:23', '2026-12-01 14:11:23'),
('4ab3963d-c09d-486d-9073-e5b78b779af0', 'App\\Notifications\\Notice', 'App\\Models\\User', 1, '{\"title\":\"Course waiting for review\",\"body\":\"tasnim jday submitted \\\"test\\\".\",\"url\":\"http:\\/\\/127.0.0.1:8000\\/admin\\/moderation\"}', '2026-12-01 14:11:17', '2026-12-01 13:56:00', '2026-12-01 14:11:17');

-- --------------------------------------------------------

--
-- Table structure for table `password_reset_tokens`
--

CREATE TABLE `password_reset_tokens` (
  `email` varchar(255) NOT NULL,
  `token` varchar(255) NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `quizzes`
--

CREATE TABLE `quizzes` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `lesson_id` bigint(20) UNSIGNED NOT NULL,
  `pass_score` tinyint(3) UNSIGNED NOT NULL DEFAULT 70,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `quizzes`
--

INSERT INTO `quizzes` (`id`, `lesson_id`, `pass_score`, `created_at`, `updated_at`) VALUES
(1, 37, 70, '2026-12-01 13:56:39', '2026-12-01 13:56:39');

-- --------------------------------------------------------

--
-- Table structure for table `quiz_attempts`
--

CREATE TABLE `quiz_attempts` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `quiz_id` bigint(20) UNSIGNED NOT NULL,
  `user_id` bigint(20) UNSIGNED NOT NULL,
  `score` tinyint(3) UNSIGNED NOT NULL,
  `passed` tinyint(1) NOT NULL DEFAULT 0,
  `answers` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL CHECK (json_valid(`answers`)),
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `quiz_questions`
--

CREATE TABLE `quiz_questions` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `quiz_id` bigint(20) UNSIGNED NOT NULL,
  `question` text NOT NULL,
  `options` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL CHECK (json_valid(`options`)),
  `correct_index` tinyint(3) UNSIGNED NOT NULL,
  `explanation` text DEFAULT NULL,
  `position` smallint(5) UNSIGNED NOT NULL DEFAULT 1,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `quiz_questions`
--

INSERT INTO `quiz_questions` (`id`, `quiz_id`, `question`, `options`, `correct_index`, `explanation`, `position`, `created_at`, `updated_at`) VALUES
(1, 1, 'test', '[\"1\",\"2\",\"3\",\"4\"]', 1, '888', 1, '2026-12-01 13:56:39', '2026-12-01 13:56:39');

-- --------------------------------------------------------

--
-- Table structure for table `reviews`
--

CREATE TABLE `reviews` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `course_id` bigint(20) UNSIGNED NOT NULL,
  `user_id` bigint(20) UNSIGNED NOT NULL,
  `rating` tinyint(3) UNSIGNED NOT NULL,
  `comment` text DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `reviews`
--

INSERT INTO `reviews` (`id`, `course_id`, `user_id`, `rating`, `comment`, `created_at`, `updated_at`) VALUES
(1, 1, 5, 5, 'Clear lessons and a great project to follow.', '2026-12-01 13:38:05', '2026-12-01 13:38:05'),
(2, 1, 4, 4, 'Very practical. I would love a few more exercises.', '2026-12-01 13:38:05', '2026-12-01 13:38:05'),
(3, 2, 5, 4, 'Good pace for beginners.', '2026-12-01 13:38:05', '2026-12-01 13:38:05'),
(4, 4, 6, 5, 'Short, useful and well organised.', '2026-12-01 13:38:05', '2026-12-01 13:38:05');

-- --------------------------------------------------------

--
-- Table structure for table `sessions`
--

CREATE TABLE `sessions` (
  `id` varchar(255) NOT NULL,
  `user_id` bigint(20) UNSIGNED DEFAULT NULL,
  `ip_address` varchar(45) DEFAULT NULL,
  `user_agent` text DEFAULT NULL,
  `payload` longtext NOT NULL,
  `last_activity` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `sessions`
--

INSERT INTO `sessions` (`id`, `user_id`, `ip_address`, `user_agent`, `payload`, `last_activity`) VALUES
('RNMuyeuuGd84snBPNphlD2DvEouRhyTiHkCVG4Ga', 1, '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36', 'eyJfdG9rZW4iOiIwVWdCYVMxYTNNTllEY3pGRmkyeU5XTmFybXdVV2dvOXlpQzE4U1V1IiwiX2ZsYXNoIjp7Im9sZCI6W10sIm5ldyI6W119LCJfcHJldmlvdXMiOnsidXJsIjoiaHR0cDpcL1wvMTI3LjAuMC4xOjgwMDBcL2xvZ2luIiwicm91dGUiOiJsb2dpbiJ9LCJsb2dpbl93ZWJfNTliYTM2YWRkYzJiMmY5NDAxNTgwZjAxNGM3ZjU4ZWE0ZTMwOTg5ZCI6MSwicGFzc3dvcmRfaGFzaF93ZWIiOiJmZTAxYmQ4ZmZiYzUzM2ExYTcyMGFjNTQ4OTlkNTNjMTViNGYxMzU1N2NjMDZhMTE3MDU0YzNkZmVkZTkzOTdmIn0=', 1796138078);

-- --------------------------------------------------------

--
-- Table structure for table `users`
--

CREATE TABLE `users` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `name` varchar(255) NOT NULL,
  `email` varchar(255) NOT NULL,
  `role` varchar(255) NOT NULL DEFAULT 'student',
  `status` varchar(255) NOT NULL DEFAULT 'active',
  `avatar_path` varchar(255) DEFAULT NULL,
  `email_verified_at` timestamp NULL DEFAULT NULL,
  `password` varchar(255) NOT NULL,
  `remember_token` varchar(100) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `users`
--

INSERT INTO `users` (`id`, `name`, `email`, `role`, `status`, `avatar_path`, `email_verified_at`, `password`, `remember_token`, `created_at`, `updated_at`) VALUES
(1, 'Maya Laurent', 'admin@atrium.test', 'admin', 'active', NULL, NULL, '$2y$12$YpPhVxP2UE4K541ZWK9KSu6e2Xc/L0iRQV9yvRuKjfjKM6fvKexni', NULL, '2026-12-01 13:37:54', '2026-12-01 14:10:22'),
(2, 'Daniel Hart', 'daniel@atrium.test', 'teacher', 'active', NULL, NULL, '$2y$12$Mn3NLj1ZZoVIVrlej7wPIe7LmwPiGsN5oXwjkoSm.J8kyoPiLWaDq', NULL, '2026-12-01 13:37:55', '2026-12-01 13:37:55'),
(3, 'Sofia Reyes', 'sofia@atrium.test', 'teacher', 'active', NULL, NULL, '$2y$12$sFjh/VQV9tnx3iQrS1G3XeLyljxxTss/f5iijVJPR07J7C7YOxuge', NULL, '2026-12-01 13:37:56', '2026-12-01 13:37:56'),
(4, 'Lina Moreau', 'lina@atrium.test', 'student', 'active', NULL, NULL, '$2y$12$8xKZhW5/DU8AsTF/PLsA2u6yVJyURa5riqtmJ1J6Jx7FRfIuw3886', NULL, '2026-12-01 13:37:58', '2026-12-01 13:37:58'),
(5, 'Yanis Amari', 'yanis@atrium.test', 'student', 'active', NULL, NULL, '$2y$12$1OoKEuNjo.dmOkZwHXQgX.DPS/tIW7bUGSG5Ueae8EEm3jCeUGKyy', NULL, '2026-12-01 13:37:59', '2026-12-01 13:37:59'),
(6, 'Chloé Dubois', 'chloe@atrium.test', 'student', 'active', NULL, NULL, '$2y$12$rf8ztPDBnw2/tHJPo2IGqeCIGfZdPPX6vvT0uh5uAG6cRKYgi3bBK', NULL, '2026-12-01 13:38:00', '2026-12-01 13:38:00'),
(7, 'louay jlassi', 'louayjlassi1@gmail.com', 'student', 'active', NULL, NULL, '$2y$12$9hz.iXHxIb8dy3Dg3OJrqefo11Lfv9H6/NrwgeeqTXDu.v3IqC/N2', NULL, '2026-12-01 13:47:37', '2026-12-01 13:47:37'),
(8, 'tasnim jday', 'tasnimjday1@gmail.com', 'teacher', 'active', NULL, NULL, '$2y$12$neWHJIGeciFlvpWVFbOs9.MvtWRrt6sU5zgBjI0PQqLIuJFMNkOwe', NULL, '2026-12-01 13:54:00', '2026-12-01 13:54:00');

--
-- Indexes for dumped tables
--

--
-- Indexes for table `applications`
--
ALTER TABLE `applications`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `applications_internship_id_user_id_unique` (`internship_id`,`user_id`),
  ADD KEY `applications_user_id_foreign` (`user_id`);

--
-- Indexes for table `application_messages`
--
ALTER TABLE `application_messages`
  ADD PRIMARY KEY (`id`),
  ADD KEY `application_messages_application_id_foreign` (`application_id`),
  ADD KEY `application_messages_user_id_foreign` (`user_id`);

--
-- Indexes for table `cache`
--
ALTER TABLE `cache`
  ADD PRIMARY KEY (`key`),
  ADD KEY `cache_expiration_index` (`expiration`);

--
-- Indexes for table `cache_locks`
--
ALTER TABLE `cache_locks`
  ADD PRIMARY KEY (`key`),
  ADD KEY `cache_locks_expiration_index` (`expiration`);

--
-- Indexes for table `courses`
--
ALTER TABLE `courses`
  ADD PRIMARY KEY (`id`),
  ADD KEY `courses_teacher_id_foreign` (`teacher_id`);

--
-- Indexes for table `course_questions`
--
ALTER TABLE `course_questions`
  ADD PRIMARY KEY (`id`),
  ADD KEY `course_questions_course_id_foreign` (`course_id`),
  ADD KEY `course_questions_user_id_foreign` (`user_id`),
  ADD KEY `course_questions_answered_by_foreign` (`answered_by`);

--
-- Indexes for table `enrollments`
--
ALTER TABLE `enrollments`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `enrollments_user_id_course_id_unique` (`user_id`,`course_id`),
  ADD KEY `enrollments_course_id_foreign` (`course_id`);

--
-- Indexes for table `failed_jobs`
--
ALTER TABLE `failed_jobs`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `failed_jobs_uuid_unique` (`uuid`),
  ADD KEY `failed_jobs_connection_queue_failed_at_index` (`connection`,`queue`,`failed_at`);

--
-- Indexes for table `internships`
--
ALTER TABLE `internships`
  ADD PRIMARY KEY (`id`),
  ADD KEY `internships_posted_by_foreign` (`posted_by`);

--
-- Indexes for table `jobs`
--
ALTER TABLE `jobs`
  ADD PRIMARY KEY (`id`),
  ADD KEY `jobs_queue_index` (`queue`);

--
-- Indexes for table `job_batches`
--
ALTER TABLE `job_batches`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `lessons`
--
ALTER TABLE `lessons`
  ADD PRIMARY KEY (`id`),
  ADD KEY `lessons_course_id_foreign` (`course_id`);

--
-- Indexes for table `lesson_completions`
--
ALTER TABLE `lesson_completions`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `lesson_completions_lesson_id_user_id_unique` (`lesson_id`,`user_id`),
  ADD KEY `lesson_completions_user_id_foreign` (`user_id`);

--
-- Indexes for table `migrations`
--
ALTER TABLE `migrations`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `notifications`
--
ALTER TABLE `notifications`
  ADD PRIMARY KEY (`id`),
  ADD KEY `notifications_notifiable_type_notifiable_id_index` (`notifiable_type`,`notifiable_id`);

--
-- Indexes for table `password_reset_tokens`
--
ALTER TABLE `password_reset_tokens`
  ADD PRIMARY KEY (`email`);

--
-- Indexes for table `quizzes`
--
ALTER TABLE `quizzes`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `quizzes_lesson_id_unique` (`lesson_id`);

--
-- Indexes for table `quiz_attempts`
--
ALTER TABLE `quiz_attempts`
  ADD PRIMARY KEY (`id`),
  ADD KEY `quiz_attempts_quiz_id_foreign` (`quiz_id`),
  ADD KEY `quiz_attempts_user_id_foreign` (`user_id`);

--
-- Indexes for table `quiz_questions`
--
ALTER TABLE `quiz_questions`
  ADD PRIMARY KEY (`id`),
  ADD KEY `quiz_questions_quiz_id_foreign` (`quiz_id`);

--
-- Indexes for table `reviews`
--
ALTER TABLE `reviews`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `reviews_course_id_user_id_unique` (`course_id`,`user_id`),
  ADD KEY `reviews_user_id_foreign` (`user_id`);

--
-- Indexes for table `sessions`
--
ALTER TABLE `sessions`
  ADD PRIMARY KEY (`id`),
  ADD KEY `sessions_user_id_index` (`user_id`),
  ADD KEY `sessions_last_activity_index` (`last_activity`);

--
-- Indexes for table `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `users_email_unique` (`email`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `applications`
--
ALTER TABLE `applications`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT for table `application_messages`
--
ALTER TABLE `application_messages`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT for table `courses`
--
ALTER TABLE `courses`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=8;

--
-- AUTO_INCREMENT for table `course_questions`
--
ALTER TABLE `course_questions`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `enrollments`
--
ALTER TABLE `enrollments`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=8;

--
-- AUTO_INCREMENT for table `failed_jobs`
--
ALTER TABLE `failed_jobs`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `internships`
--
ALTER TABLE `internships`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT for table `jobs`
--
ALTER TABLE `jobs`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `lessons`
--
ALTER TABLE `lessons`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=38;

--
-- AUTO_INCREMENT for table `lesson_completions`
--
ALTER TABLE `lesson_completions`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=21;

--
-- AUTO_INCREMENT for table `migrations`
--
ALTER TABLE `migrations`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=11;

--
-- AUTO_INCREMENT for table `quizzes`
--
ALTER TABLE `quizzes`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT for table `quiz_attempts`
--
ALTER TABLE `quiz_attempts`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `quiz_questions`
--
ALTER TABLE `quiz_questions`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT for table `reviews`
--
ALTER TABLE `reviews`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- AUTO_INCREMENT for table `users`
--
ALTER TABLE `users`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=9;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `applications`
--
ALTER TABLE `applications`
  ADD CONSTRAINT `applications_internship_id_foreign` FOREIGN KEY (`internship_id`) REFERENCES `internships` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `applications_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `application_messages`
--
ALTER TABLE `application_messages`
  ADD CONSTRAINT `application_messages_application_id_foreign` FOREIGN KEY (`application_id`) REFERENCES `applications` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `application_messages_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `courses`
--
ALTER TABLE `courses`
  ADD CONSTRAINT `courses_teacher_id_foreign` FOREIGN KEY (`teacher_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `course_questions`
--
ALTER TABLE `course_questions`
  ADD CONSTRAINT `course_questions_answered_by_foreign` FOREIGN KEY (`answered_by`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `course_questions_course_id_foreign` FOREIGN KEY (`course_id`) REFERENCES `courses` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `course_questions_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `enrollments`
--
ALTER TABLE `enrollments`
  ADD CONSTRAINT `enrollments_course_id_foreign` FOREIGN KEY (`course_id`) REFERENCES `courses` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `enrollments_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `internships`
--
ALTER TABLE `internships`
  ADD CONSTRAINT `internships_posted_by_foreign` FOREIGN KEY (`posted_by`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `lessons`
--
ALTER TABLE `lessons`
  ADD CONSTRAINT `lessons_course_id_foreign` FOREIGN KEY (`course_id`) REFERENCES `courses` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `lesson_completions`
--
ALTER TABLE `lesson_completions`
  ADD CONSTRAINT `lesson_completions_lesson_id_foreign` FOREIGN KEY (`lesson_id`) REFERENCES `lessons` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `lesson_completions_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `quizzes`
--
ALTER TABLE `quizzes`
  ADD CONSTRAINT `quizzes_lesson_id_foreign` FOREIGN KEY (`lesson_id`) REFERENCES `lessons` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `quiz_attempts`
--
ALTER TABLE `quiz_attempts`
  ADD CONSTRAINT `quiz_attempts_quiz_id_foreign` FOREIGN KEY (`quiz_id`) REFERENCES `quizzes` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `quiz_attempts_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `quiz_questions`
--
ALTER TABLE `quiz_questions`
  ADD CONSTRAINT `quiz_questions_quiz_id_foreign` FOREIGN KEY (`quiz_id`) REFERENCES `quizzes` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `reviews`
--
ALTER TABLE `reviews`
  ADD CONSTRAINT `reviews_course_id_foreign` FOREIGN KEY (`course_id`) REFERENCES `courses` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `reviews_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
