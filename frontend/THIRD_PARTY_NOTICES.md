# EduManage frontend third-party notices

## 21st.dev

[Shimmer Button by @chamaac](https://21st.dev/@chamaac/components/shimmer-button) · [Author registry](https://chamaac.com/r/shimmer-button.json) · MIT, as designated by the 21st.dev listing.
The JSX adaptation uses the author's LazyMotion, gradient text and background-position animation. Tokens, finite repeats and reduced-motion handling are local changes. The author registry lists clsx and tailwind-merge. Its source also imports Motion.

MIT License

Copyright (c) 2026 @chamaac

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.


## Aceternity UI

[Moving Border](https://ui.aceternity.com/components/moving-border) · [Source](https://ui.aceternity.com/registry/moving-border.json) · [Free component usage terms](https://ui.aceternity.com/pricing) · [Site terms](https://ui.aceternity.com/terms).

Aceternity Solutions Private Limited. Free component for personal and commercial React projects. Used within EduManage only. Do not redistribute the source as a component library or template. The adaptation retains the Motion SVG path animation with JavaScript, theme tokens, compact dimensions and a static alternative.

[Sidebar by Manu Arora](https://ui.aceternity.com/components/sidebar) · [Original registry source](https://ui.aceternity.com/registry/sidebar.json) · [Free component usage terms](https://ui.aceternity.com/pricing) · [Site terms](https://ui.aceternity.com/terms).

The free Sidebar is adapted for use within EduManage. The JSX adaptation retains the provider, desktop sidebar and link pattern. It uses React Router links, Lucide icons, an explicit persisted toggle, CSS width and opacity transitions, and a separate accessible mobile drawer. No premium assets are used. Keep the source within the application. Verify redistribution permission separately before publishing source files.

## Radix primitives

[Switch](https://github.com/radix-ui/primitives/tree/main/packages/react/switch) (1.4.6) is used through the installed radix-ui package under the WorkOS MIT license below. The existing local wrapper styles Root and Thumb and connects boolean state to account forms and status confirmation.

[Dialog](https://github.com/radix-ui/primitives/tree/main/packages/react/dialog) (1.3.6) and [Avatar](https://github.com/radix-ui/primitives/tree/main/packages/react/avatar) (1.3.5) are imported unmodified through radix-ui. Local wrappers provide drawer navigation, styling and account initials. The installed packages include the following MIT license.

MIT License

Copyright (c) 2022 WorkOS

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

## shadcn/ui

[Official MIT license](https://raw.githubusercontent.com/shadcn-ui/ui/main/LICENSE.md). New York v4 registry sources:

- [button](https://ui.shadcn.com/docs/components/button) · [registry](https://ui.shadcn.com/r/styles/new-york-v4/button.json)
- [input](https://ui.shadcn.com/docs/components/input) · [registry](https://ui.shadcn.com/r/styles/new-york-v4/input.json)
- [alert-dialog](https://ui.shadcn.com/docs/components/alert-dialog) · [registry](https://ui.shadcn.com/r/styles/new-york-v4/alert-dialog.json)
- [dropdown-menu](https://ui.shadcn.com/docs/components/dropdown-menu) · [registry](https://ui.shadcn.com/r/styles/new-york-v4/dropdown-menu.json)
- [tooltip](https://ui.shadcn.com/docs/components/tooltip) · [registry](https://ui.shadcn.com/r/styles/new-york-v4/tooltip.json)

Converted TSX to JSX, mapped imports to local helpers, adjusted theme tokens and sizing, and replaced animation utilities with local CSS. Uses radix-ui, lucide-react, class-variance-authority, clsx and tailwind-merge.

MIT License

Copyright (c) 2023 shadcn

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.


## React Bits

[Official application-use license](https://raw.githubusercontent.com/DavidHDev/react-bits/main/LICENSE.md). Integrated in EduManage only. Do not publish these as a standalone component pack.

- [Spotlight Card](https://reactbits.dev/components/spotlight-card) · [JSX](https://raw.githubusercontent.com/DavidHDev/react-bits/main/src/content/Components/SpotlightCard/SpotlightCard.jsx) · [styles](https://raw.githubusercontent.com/DavidHDev/react-bits/main/src/content/Components/SpotlightCard/SpotlightCard.css)
- [Count Up](https://reactbits.dev/text-animations/count-up) · [JSX](https://raw.githubusercontent.com/DavidHDev/react-bits/main/src/content/TextAnimations/CountUp/CountUp.jsx)
- [Aurora](https://reactbits.dev/backgrounds/aurora) · [JSX](https://raw.githubusercontent.com/DavidHDev/react-bits/main/src/content/Backgrounds/Aurora/Aurora.jsx) · [styles](https://raw.githubusercontent.com/DavidHDev/react-bits/main/src/content/Backgrounds/Aurora/Aurora.css)

The React stylesheets and components use React hooks, Motion for Count Up, and native WebGL 2 for Aurora. The local versions remove client directives and synchronize animation settings in layout effects. Wrappers adapt the colors, interactions and accessibility behavior.

MIT + Commons Clause License Condition v1.0

Copyright (c) 2026 David Haz

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, and distribute the Software **as part of an application, website, or product**, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

## Commons Clause Restriction

You may use this Software, including for any commercial purpose, **so long as you do not sell, sublicense, or redistribute the components themselves-whether alone, in a bundle, or as a ported version.**

The same restriction covers the React Bits tools (Background Studio, Texture Lab, Shape Magic, Center Stage, Sound Lab and any tools added later) and the sounds in the sound library. **You may not sell, sublicense, or redistribute the tools or the sounds themselves, or offer the tools or a substantially similar copy of them as a hosted service-whether alone, in a bundle, or as a ported version.**

What you make with the tools is yours to use. You can use exported code, images, videos, and audio files in any personal or commercial application, website, or product, including paid ones. **You may not sell or redistribute the exports on their own, either individually or as the product itself, such as a sound, texture, background, or template pack.**

## No Warranty

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.


## Additional packages

- [Motion](https://github.com/motiondivision/motion), [Radix UI](https://github.com/radix-ui/primitives), [clsx](https://github.com/lukeed/clsx) and [tailwind-merge](https://github.com/dcastil/tailwind-merge) — MIT.
- [Lucide React](https://github.com/lucide-icons/lucide) — ISC and applicable Feather icon notices.
- [Class Variance Authority](https://github.com/joe-bell/cva) — Apache-2.0.
- [Geist Variable](https://github.com/vercel/geist-font) via Fontsource — SIL Open Font License 1.1.

The installed packages include their respective notices. Preserve them with distribution.

## Geist license
Copyright 2024 The Geist Project Authors (https://github.com/vercel/geist-font) Geist-Italic[wght].ttf: Copyright 2024 The Geist Project Authors (https://github.com/vercel/geist-font)

This Font Software is licensed under the SIL Open Font License, Version 1.1.
This license is copied below, and is also available with a FAQ at:
http://scripts.sil.org/OFL


-----------------------------------------------------------
SIL OPEN FONT LICENSE Version 1.1 - 26 February 2007
-----------------------------------------------------------

PREAMBLE
The goals of the Open Font License (OFL) are to stimulate worldwide
development of collaborative font projects, to support the font creation
efforts of academic and linguistic communities, and to provide a free and
open framework in which fonts may be shared and improved in partnership
with others.

The OFL allows the licensed fonts to be used, studied, modified and
redistributed freely as long as they are not sold by themselves. The
fonts, including any derivative works, can be bundled, embedded,
redistributed and/or sold with any software provided that any reserved
names are not used by derivative works. The fonts and derivatives,
however, cannot be released under any other type of license. The
requirement for fonts to remain under this license does not apply
to any document created using the fonts or their derivatives.

DEFINITIONS
"Font Software" refers to the set of files released by the Copyright
Holder(s) under this license and clearly marked as such. This may
include source files, build scripts and documentation.

"Reserved Font Name" refers to any names specified as such after the
copyright statement(s).

"Original Version" refers to the collection of Font Software components as
distributed by the Copyright Holder(s).

"Modified Version" refers to any derivative made by adding to, deleting,
or substituting -- in part or in whole -- any of the components of the
Original Version, by changing formats or by porting the Font Software to a
new environment.

"Author" refers to any designer, engineer, programmer, technical
writer or other person who contributed to the Font Software.

PERMISSION & CONDITIONS
Permission is hereby granted, free of charge, to any person obtaining
a copy of the Font Software, to use, study, copy, merge, embed, modify,
redistribute, and sell modified and unmodified copies of the Font
Software, subject to the following conditions:

1) Neither the Font Software nor any of its individual components,
in Original or Modified Versions, may be sold by itself.

2) Original or Modified Versions of the Font Software may be bundled,
redistributed and/or sold with any software, provided that each copy
contains the above copyright notice and this license. These can be
included either as stand-alone text files, human-readable headers or
in the appropriate machine-readable metadata fields within text or
binary files as long as those fields can be easily viewed by the user.

3) No Modified Version of the Font Software may use the Reserved Font
Name(s) unless explicit written permission is granted by the corresponding
Copyright Holder. This restriction only applies to the primary font name as
presented to the users.

4) The name(s) of the Copyright Holder(s) or the Author(s) of the Font
Software shall not be used to promote, endorse or advertise any
Modified Version, except to acknowledge the contribution(s) of the
Copyright Holder(s) and the Author(s) or with their explicit written
permission.

5) The Font Software, modified or unmodified, in part or in whole,
must be distributed entirely under this license, and must not be
distributed under any other license. The requirement for fonts to
remain under this license does not apply to any document created
using the Font Software.

TERMINATION
This license becomes null and void if any of the above conditions are
not met.

DISCLAIMER
THE FONT SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND,
EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO ANY WARRANTIES OF
MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT
OF COPYRIGHT, PATENT, TRADEMARK, OR OTHER RIGHT. IN NO EVENT SHALL THE
COPYRIGHT HOLDER BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY,
INCLUDING ANY GENERAL, SPECIAL, INDIRECT, INCIDENTAL, OR CONSEQUENTIAL
DAMAGES, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING
FROM, OUT OF THE USE OR INABILITY TO USE THE FONT SOFTWARE OR FROM
OTHER DEALINGS IN THE FONT SOFTWARE.

