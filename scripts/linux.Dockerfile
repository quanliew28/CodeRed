# Builds and tests CodeRed on Linux: `scripts/dev linux`.
FROM debian:trixie-slim
RUN apt-get update -qq && apt-get install -y -qq --no-install-recommends \
    ca-certificates clang clangd curl git lld llvm mesa-vulkan-drivers pkg-config unzip fonts-dejavu-core fonts-inter \
    libfontconfig-dev libfreetype-dev libharfbuzz-dev libwayland-dev libxcb-randr0-dev libxcb1-dev libxkbcommon-dev \
    libglib2.0-bin xdg-utils && rm -rf /var/lib/apt/lists/*
ARG BLOOD=0.0.28
ARG WGPU=v29.0.1.1
RUN set -eu; cd /tmp; case "$(uname -m)" in aarch64) b=arm64; w=aarch64 ;; *) b=x86_64; w=x86_64 ;; esac; \
    curl -fsSLO "https://github.com/anomalyco/blood/releases/download/v$BLOOD/blood-$BLOOD-linux-$b.tar.gz"; \
    curl -fsSLO "https://github.com/anomalyco/blood/releases/download/v$BLOOD/SHA256SUMS.txt"; \
    grep "blood-$BLOOD-linux-$b.tar.gz" SHA256SUMS.txt | sha256sum -c -; \
    mkdir -p /opt/blood && tar xzf "blood-$BLOOD-linux-$b.tar.gz" -C /opt/blood; \
    curl -fsSLo wgpu.zip "https://github.com/gfx-rs/wgpu-native/releases/download/$WGPU/wgpu-linux-$w-release.zip"; \
    unzip -q wgpu.zip -d wgpu && cp -r wgpu/include wgpu/lib /usr/local/ && ldconfig; rm -rf /tmp/*
ENV PATH=/opt/blood:$PATH BLOOD_STD_STORE=/opt/blood/std-store
# Root may write anywhere, which hides mistakes about permissions.
RUN useradd -m dev && mkdir -p /src /home/dev/.cache && chown dev /src /home/dev/.cache
USER dev
WORKDIR /src
