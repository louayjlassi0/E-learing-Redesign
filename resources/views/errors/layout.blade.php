<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>@yield('title') · {{ config('app.name', 'Stepwise') }}</title>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link href="https://fonts.googleapis.com/css2?family=Inter+Tight:wght@700;800&family=Inter:wght@400;600&display=swap" rel="stylesheet">
    <style>
        * { box-sizing: border-box; }
        body { margin: 0; font-family: Inter, system-ui, sans-serif; color: #16181D; }
        .sky { position: relative; min-height: 100vh; overflow: hidden; background: #4A8FD9; text-align: center; }
        .brand { position: absolute; left: 24px; top: 20px; display: inline-flex; align-items: center; gap: 10px; color: #16181D; text-decoration: none; font: 700 22px 'Inter Tight', sans-serif; }
        .brand span { display: grid; place-items: center; width: 34px; height: 34px; border-radius: 10px; background: #16181D; color: #D2DC86; font-size: 16px; }
        .center { position: relative; z-index: 2; padding: 18vh 24px 0; }
        .code { margin: 0; font: 800 clamp(6rem, 24vw, 15rem)/.85 'Inter Tight', sans-serif; letter-spacing: -.05em; }
        h1 { margin: 14px 0 0; font: 700 clamp(2rem, 5vw, 3.2rem)/1.05 'Inter Tight', sans-serif; letter-spacing: -.03em; }
        h1 span { background: #C5D15A; border-radius: .28em; padding: 0 .2em .06em; }
        .msg { max-width: 460px; margin: 18px auto 0; font-size: 18px; opacity: .85; }
        .actions { margin-top: 28px; display: flex; flex-wrap: wrap; justify-content: center; gap: 12px; }
        .btn { display: inline-block; padding: 12px 24px; border-radius: 999px; background: #F1F3DF; color: #16181D; font-weight: 600; text-decoration: none; }
        .btn.dark { background: #16181D; color: #fff; }
        .hill { position: absolute; z-index: 1; left: -10%; right: -10%; bottom: -26vh; height: 46vh; border-radius: 50% 50% 0 0 / 100% 100% 0 0; background: #E7EBD4; }
    </style>
</head>
<body>
<main class="sky">
    <a class="brand" href="{{ url('/') }}"><span>S</span>{{ config('app.name', 'Stepwise') }}</a>
    <div class="center">
        <p class="code">@yield('code')</p>
        <h1><span>@yield('title')</span></h1>
        <p class="msg">@yield('message')</p>
        <div class="actions">
            <a class="btn dark" href="{{ url('/') }}">Go home</a>
            <a class="btn" href="javascript:history.back()">Go back</a>
        </div>
    </div>
    <div class="hill"></div>
</main>
</body>
</html>
