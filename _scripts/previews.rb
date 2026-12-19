# Run from repo root after changing a publication image or portrait:
# ruby _scripts/previews.rb (requires FFmpeg with libwebp and libx264)
require 'yaml'
require 'json'
require 'digest'
require 'tmpdir'
require 'fileutils'

dir = 'images/previews'
FileUtils.mkdir_p(dir)
portrait = YAML.load_file('_data/bio.yml')['head_pic']
paths = YAML.load_file('_data/publications.yml').map { |p| p['imgurl'] }.compact
manifest = {}
Dir.mktmpdir do |tmp|
  (paths + [portrait]).uniq.sort.each do |url|
    next unless url.start_with?('/') && File.file?(url.delete_prefix('/'))
    src = url.delete_prefix('/')
    video = File.extname(src).downcase == '.gif'
    entry = manifest[url] = {}
    encode = lambda do |ext, *args|
      output = File.join(tmp, "preview.#{ext}")
      system(ENV.fetch('FFMPEG', 'ffmpeg'), '-y', '-loglevel', 'error', '-i', src,
             '-an', *args, output, exception: true)
      hash = Digest::SHA256.file(output).hexdigest[0, 16]
      dest = "#{dir}/#{File.basename(src, '.*')}.#{hash}.#{ext}"
      FileUtils.mv(output, dest)
      entry[ext] = "/#{dest}"
    end
    encode.call('webp', '-frames:v', '1', '-vf', "scale='min(640,iw)':-2:flags=lanczos",
                '-c:v', 'libwebp', '-quality', '92', '-compression_level', '6')
    if video
      encode.call('mp4', '-c:v', 'libx264', '-crf', '17', '-preset', 'fast',
                  '-pix_fmt', 'yuv420p', '-movflags', '+faststart', '-fps_mode', 'vfr')
    end
  end
end
File.write('_data/previews.json', JSON.pretty_generate(manifest) + "\n")
