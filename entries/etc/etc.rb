s='%49s'%$/*3
32.times{gets&&s<<$_.chomp
s<<s[(-s.size..-1).max_by{|j|'120b'.bytes.index{s[j-_1]!=s[-_1]}||99}]while s.size%49<48
s<<$/}
$><<s[147..]