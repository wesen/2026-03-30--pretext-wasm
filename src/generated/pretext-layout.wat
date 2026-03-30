(module
 (type $0 (func (param i32) (result i32)))
 (type $1 (func))
 (type $2 (func (param i32)))
 (type $3 (func (param i32 i32)))
 (type $4 (func (result i32)))
 (type $5 (func (param i32 i32) (result i32)))
 (type $6 (func (param i32 f64) (result i32)))
 (type $7 (func (param i32 i32 i32 i32 i32 i32 i32 i32 f64 f64 f64 i32 i32) (result i32)))
 (type $8 (func (param i32 i32) (result f64)))
 (type $9 (func (param i32 i32 i32 i32)))
 (type $10 (func (param i32 i32 i64)))
 (type $11 (func (param i32 i32 i32)))
 (type $12 (func (param i32 f64 f64) (result f64)))
 (type $13 (func (param i32 f64)))
 (type $14 (func (param i32 i32 i32) (result i32)))
 (import "env" "abort" (func $~lib/builtins/abort (param i32 i32 i32 i32)))
 (global $~lib/rt/itcms/total (mut i32) (i32.const 0))
 (global $~lib/rt/itcms/threshold (mut i32) (i32.const 0))
 (global $~lib/rt/itcms/state (mut i32) (i32.const 0))
 (global $~lib/rt/itcms/visitCount (mut i32) (i32.const 0))
 (global $~lib/rt/itcms/pinSpace (mut i32) (i32.const 0))
 (global $~lib/rt/itcms/iter (mut i32) (i32.const 0))
 (global $~lib/rt/itcms/toSpace (mut i32) (i32.const 0))
 (global $~lib/rt/itcms/white (mut i32) (i32.const 0))
 (global $~lib/rt/itcms/fromSpace (mut i32) (i32.const 0))
 (global $~lib/rt/tlsf/ROOT (mut i32) (i32.const 0))
 (global $assembly/pretext-layout/preparedStates (mut i32) (i32.const 0))
 (global $assembly/pretext-layout/activeState (mut i32) (i32.const 0))
 (global $assembly/pretext-layout/activeMaxWidth (mut f64) (f64.const 0))
 (global $assembly/pretext-layout/activeLineCount (mut i32) (i32.const 0))
 (global $assembly/pretext-layout/activeLineW (mut f64) (f64.const 0))
 (global $assembly/pretext-layout/activeHasContent (mut i32) (i32.const 0))
 (global $assembly/pretext-layout/activeLineEndSegmentIndex (mut i32) (i32.const 0))
 (global $assembly/pretext-layout/activeLineEndGraphemeIndex (mut i32) (i32.const 0))
 (global $assembly/pretext-layout/activePendingBreakSegmentIndex (mut i32) (i32.const -1))
 (global $assembly/pretext-layout/activePendingBreakFitWidth (mut f64) (f64.const 0))
 (global $assembly/pretext-layout/activePendingBreakKind (mut i32) (i32.const -1))
 (global $~lib/rt/__rtti_base i32 (i32.const 1664))
 (global $~lib/memory/__stack_pointer (mut i32) (i32.const 34468))
 (memory $0 1)
 (data $0 (i32.const 1036) ",")
 (data $0.1 (i32.const 1048) "\02\00\00\00\1c\00\00\00I\00n\00v\00a\00l\00i\00d\00 \00l\00e\00n\00g\00t\00h")
 (data $1 (i32.const 1084) ",")
 (data $1.1 (i32.const 1096) "\02\00\00\00\1a\00\00\00~\00l\00i\00b\00/\00a\00r\00r\00a\00y\00.\00t\00s")
 (data $2 (i32.const 1132) "<")
 (data $2.1 (i32.const 1144) "\02\00\00\00(\00\00\00A\00l\00l\00o\00c\00a\00t\00i\00o\00n\00 \00t\00o\00o\00 \00l\00a\00r\00g\00e")
 (data $3 (i32.const 1196) "<")
 (data $3.1 (i32.const 1208) "\02\00\00\00 \00\00\00~\00l\00i\00b\00/\00r\00t\00/\00i\00t\00c\00m\00s\00.\00t\00s")
 (data $6 (i32.const 1324) "<")
 (data $6.1 (i32.const 1336) "\02\00\00\00$\00\00\00I\00n\00d\00e\00x\00 \00o\00u\00t\00 \00o\00f\00 \00r\00a\00n\00g\00e")
 (data $7 (i32.const 1388) ",")
 (data $7.1 (i32.const 1400) "\02\00\00\00\14\00\00\00~\00l\00i\00b\00/\00r\00t\00.\00t\00s")
 (data $9 (i32.const 1468) "<")
 (data $9.1 (i32.const 1480) "\02\00\00\00\1e\00\00\00~\00l\00i\00b\00/\00r\00t\00/\00t\00l\00s\00f\00.\00t\00s")
 (data $10 (i32.const 1532) "<")
 (data $10.1 (i32.const 1544) "\02\00\00\00*\00\00\00O\00b\00j\00e\00c\00t\00 \00a\00l\00r\00e\00a\00d\00y\00 \00p\00i\00n\00n\00e\00d")
 (data $11 (i32.const 1596) "<")
 (data $11.1 (i32.const 1608) "\02\00\00\00(\00\00\00O\00b\00j\00e\00c\00t\00 \00i\00s\00 \00n\00o\00t\00 \00p\00i\00n\00n\00e\00d")
 (data $12 (i32.const 1664) "\08\00\00\00 \00\00\00 \00\00\00 ")
 (data $12.1 (i32.const 1688) "\01\1a\00\00\01\t\00\00\02A")
 (export "clearPreparedStates" (func $assembly/pretext-layout/clearPreparedStates))
 (export "countPreparedLines" (func $assembly/pretext-layout/countPreparedLines))
 (export "layoutHeight" (func $assembly/pretext-layout/layoutHeight))
 (export "getPreparedStateCount" (func $assembly/pretext-layout/getPreparedStateCount))
 (export "__new" (func $~lib/rt/itcms/__new))
 (export "__pin" (func $~lib/rt/itcms/__pin))
 (export "__unpin" (func $~lib/rt/itcms/__unpin))
 (export "__collect" (func $~lib/rt/itcms/__collect))
 (export "__rtti_base" (global $~lib/rt/__rtti_base))
 (export "memory" (memory $0))
 (export "createPreparedState" (func $export:assembly/pretext-layout/createPreparedState))
 (export "countPreparedLinesBatch" (func $export:assembly/pretext-layout/countPreparedLinesBatch))
 (start $~start)
 (func $~lib/rt/itcms/visitRoots
  (local $0 i32)
  (local $1 i32)
  global.get $assembly/pretext-layout/preparedStates
  local.tee $0
  if
   local.get $0
   call $~lib/rt/itcms/__visit
  end
  global.get $assembly/pretext-layout/activeState
  local.tee $0
  if
   local.get $0
   call $~lib/rt/itcms/__visit
  end
  i32.const 1344
  call $~lib/rt/itcms/__visit
  i32.const 1056
  call $~lib/rt/itcms/__visit
  i32.const 1152
  call $~lib/rt/itcms/__visit
  i32.const 1552
  call $~lib/rt/itcms/__visit
  i32.const 1616
  call $~lib/rt/itcms/__visit
  global.get $~lib/rt/itcms/pinSpace
  local.tee $1
  i32.load offset=4
  i32.const -4
  i32.and
  local.set $0
  loop $while-continue|0
   local.get $0
   local.get $1
   i32.ne
   if
    local.get $0
    i32.load offset=4
    drop
    local.get $0
    i32.const 20
    i32.add
    call $~lib/rt/__visit_members
    local.get $0
    i32.load offset=4
    i32.const -4
    i32.and
    local.set $0
    br $while-continue|0
   end
  end
 )
 (func $~lib/rt/itcms/Object#makeGray (param $0 i32)
  (local $1 i32)
  (local $2 i32)
  (local $3 i32)
  local.get $0
  global.get $~lib/rt/itcms/iter
  i32.eq
  if
   local.get $0
   i32.load offset=8
   global.set $~lib/rt/itcms/iter
  end
  block $__inlined_func$~lib/rt/itcms/Object#unlink
   local.get $0
   i32.load offset=4
   i32.const -4
   i32.and
   local.tee $1
   i32.eqz
   if
    local.get $0
    i32.load offset=8
    drop
    br $__inlined_func$~lib/rt/itcms/Object#unlink
   end
   local.get $1
   local.get $0
   i32.load offset=8
   local.tee $2
   i32.store offset=8
   local.get $2
   local.get $1
   local.get $2
   i32.load offset=4
   i32.const 3
   i32.and
   i32.or
   i32.store offset=4
  end
  global.get $~lib/rt/itcms/toSpace
  local.set $2
  local.get $0
  i32.load offset=12
  local.tee $1
  i32.const 2
  i32.le_u
  if (result i32)
   i32.const 1
  else
   local.get $1
   i32.const 1664
   i32.load
   i32.gt_u
   if
    i32.const 1344
    i32.const 1408
    i32.const 21
    i32.const 28
    call $~lib/builtins/abort
    unreachable
   end
   local.get $1
   i32.const 2
   i32.shl
   i32.const 1668
   i32.add
   i32.load
   i32.const 32
   i32.and
  end
  local.set $3
  local.get $2
  i32.load offset=8
  local.set $1
  local.get $0
  global.get $~lib/rt/itcms/white
  i32.eqz
  i32.const 2
  local.get $3
  select
  local.get $2
  i32.or
  i32.store offset=4
  local.get $0
  local.get $1
  i32.store offset=8
  local.get $1
  local.get $0
  local.get $1
  i32.load offset=4
  i32.const 3
  i32.and
  i32.or
  i32.store offset=4
  local.get $2
  local.get $0
  i32.store offset=8
 )
 (func $~lib/rt/itcms/__visit (param $0 i32)
  local.get $0
  i32.eqz
  if
   return
  end
  global.get $~lib/rt/itcms/white
  local.get $0
  i32.const 20
  i32.sub
  local.tee $0
  i32.load offset=4
  i32.const 3
  i32.and
  i32.eq
  if
   local.get $0
   call $~lib/rt/itcms/Object#makeGray
   global.get $~lib/rt/itcms/visitCount
   i32.const 1
   i32.add
   global.set $~lib/rt/itcms/visitCount
  end
 )
 (func $~lib/rt/tlsf/removeBlock (param $0 i32) (param $1 i32)
  (local $2 i32)
  (local $3 i32)
  (local $4 i32)
  (local $5 i32)
  local.get $1
  i32.load
  i32.const -4
  i32.and
  local.tee $3
  i32.const 256
  i32.lt_u
  if (result i32)
   local.get $3
   i32.const 4
   i32.shr_u
  else
   i32.const 31
   i32.const 1073741820
   local.get $3
   local.get $3
   i32.const 1073741820
   i32.ge_u
   select
   local.tee $3
   i32.clz
   i32.sub
   local.tee $4
   i32.const 7
   i32.sub
   local.set $2
   local.get $3
   local.get $4
   i32.const 4
   i32.sub
   i32.shr_u
   i32.const 16
   i32.xor
  end
  local.set $3
  local.get $1
  i32.load offset=8
  local.set $5
  local.get $1
  i32.load offset=4
  local.tee $4
  if
   local.get $4
   local.get $5
   i32.store offset=8
  end
  local.get $5
  if
   local.get $5
   local.get $4
   i32.store offset=4
  end
  local.get $1
  local.get $0
  local.get $2
  i32.const 4
  i32.shl
  local.get $3
  i32.add
  i32.const 2
  i32.shl
  i32.add
  local.tee $1
  i32.load offset=96
  i32.eq
  if
   local.get $1
   local.get $5
   i32.store offset=96
   local.get $5
   i32.eqz
   if
    local.get $0
    local.get $2
    i32.const 2
    i32.shl
    i32.add
    local.tee $1
    i32.load offset=4
    i32.const -2
    local.get $3
    i32.rotl
    i32.and
    local.set $3
    local.get $1
    local.get $3
    i32.store offset=4
    local.get $3
    i32.eqz
    if
     local.get $0
     local.get $0
     i32.load
     i32.const -2
     local.get $2
     i32.rotl
     i32.and
     i32.store
    end
   end
  end
 )
 (func $~lib/rt/tlsf/insertBlock (param $0 i32) (param $1 i32)
  (local $2 i32)
  (local $3 i32)
  (local $4 i32)
  (local $5 i32)
  (local $6 i32)
  local.get $1
  i32.const 4
  i32.add
  local.tee $6
  local.get $1
  i32.load
  local.tee $3
  i32.const -4
  i32.and
  i32.add
  local.tee $4
  i32.load
  local.tee $2
  i32.const 1
  i32.and
  if
   local.get $0
   local.get $4
   call $~lib/rt/tlsf/removeBlock
   local.get $1
   local.get $3
   i32.const 4
   i32.add
   local.get $2
   i32.const -4
   i32.and
   i32.add
   local.tee $3
   i32.store
   local.get $6
   local.get $1
   i32.load
   i32.const -4
   i32.and
   i32.add
   local.tee $4
   i32.load
   local.set $2
  end
  local.get $3
  i32.const 2
  i32.and
  if
   local.get $1
   i32.const 4
   i32.sub
   i32.load
   local.tee $1
   i32.load
   local.set $6
   local.get $0
   local.get $1
   call $~lib/rt/tlsf/removeBlock
   local.get $1
   local.get $6
   i32.const 4
   i32.add
   local.get $3
   i32.const -4
   i32.and
   i32.add
   local.tee $3
   i32.store
  end
  local.get $4
  local.get $2
  i32.const 2
  i32.or
  i32.store
  local.get $4
  i32.const 4
  i32.sub
  local.get $1
  i32.store
  local.get $0
  local.get $3
  i32.const -4
  i32.and
  local.tee $2
  i32.const 256
  i32.lt_u
  if (result i32)
   local.get $2
   i32.const 4
   i32.shr_u
  else
   i32.const 31
   i32.const 1073741820
   local.get $2
   local.get $2
   i32.const 1073741820
   i32.ge_u
   select
   local.tee $2
   i32.clz
   i32.sub
   local.tee $3
   i32.const 7
   i32.sub
   local.set $5
   local.get $2
   local.get $3
   i32.const 4
   i32.sub
   i32.shr_u
   i32.const 16
   i32.xor
  end
  local.tee $2
  local.get $5
  i32.const 4
  i32.shl
  i32.add
  i32.const 2
  i32.shl
  i32.add
  i32.load offset=96
  local.set $3
  local.get $1
  i32.const 0
  i32.store offset=4
  local.get $1
  local.get $3
  i32.store offset=8
  local.get $3
  if
   local.get $3
   local.get $1
   i32.store offset=4
  end
  local.get $0
  local.get $5
  i32.const 4
  i32.shl
  local.get $2
  i32.add
  i32.const 2
  i32.shl
  i32.add
  local.get $1
  i32.store offset=96
  local.get $0
  local.get $0
  i32.load
  i32.const 1
  local.get $5
  i32.shl
  i32.or
  i32.store
  local.get $0
  local.get $5
  i32.const 2
  i32.shl
  i32.add
  local.tee $0
  local.get $0
  i32.load offset=4
  i32.const 1
  local.get $2
  i32.shl
  i32.or
  i32.store offset=4
 )
 (func $~lib/rt/tlsf/addMemory (param $0 i32) (param $1 i32) (param $2 i64)
  (local $3 i32)
  (local $4 i32)
  (local $5 i32)
  local.get $1
  i32.const 19
  i32.add
  i32.const -16
  i32.and
  i32.const 4
  i32.sub
  local.set $1
  local.get $0
  i32.load offset=1568
  local.tee $3
  if
   local.get $3
   local.get $1
   i32.const 16
   i32.sub
   local.tee $5
   i32.eq
   if
    local.get $3
    i32.load
    local.set $4
    local.get $5
    local.set $1
   end
  end
  local.get $2
  i32.wrap_i64
  i32.const -16
  i32.and
  local.get $1
  i32.sub
  local.tee $3
  i32.const 20
  i32.lt_u
  if
   return
  end
  local.get $1
  local.get $4
  i32.const 2
  i32.and
  local.get $3
  i32.const 8
  i32.sub
  local.tee $3
  i32.const 1
  i32.or
  i32.or
  i32.store
  local.get $1
  i32.const 0
  i32.store offset=4
  local.get $1
  i32.const 0
  i32.store offset=8
  local.get $1
  i32.const 4
  i32.add
  local.get $3
  i32.add
  local.tee $3
  i32.const 2
  i32.store
  local.get $0
  local.get $3
  i32.store offset=1568
  local.get $0
  local.get $1
  call $~lib/rt/tlsf/insertBlock
 )
 (func $~lib/rt/tlsf/initialize
  (local $0 i32)
  (local $1 i32)
  memory.size
  local.tee $1
  i32.const 0
  i32.le_s
  if (result i32)
   i32.const 1
   local.get $1
   i32.sub
   memory.grow
   i32.const 0
   i32.lt_s
  else
   i32.const 0
  end
  if
   unreachable
  end
  i32.const 34480
  i32.const 0
  i32.store
  i32.const 36048
  i32.const 0
  i32.store
  loop $for-loop|0
   local.get $0
   i32.const 23
   i32.lt_u
   if
    local.get $0
    i32.const 2
    i32.shl
    i32.const 34480
    i32.add
    i32.const 0
    i32.store offset=4
    i32.const 0
    local.set $1
    loop $for-loop|1
     local.get $1
     i32.const 16
     i32.lt_u
     if
      local.get $0
      i32.const 4
      i32.shl
      local.get $1
      i32.add
      i32.const 2
      i32.shl
      i32.const 34480
      i32.add
      i32.const 0
      i32.store offset=96
      local.get $1
      i32.const 1
      i32.add
      local.set $1
      br $for-loop|1
     end
    end
    local.get $0
    i32.const 1
    i32.add
    local.set $0
    br $for-loop|0
   end
  end
  i32.const 34480
  i32.const 36052
  memory.size
  i64.extend_i32_s
  i64.const 16
  i64.shl
  call $~lib/rt/tlsf/addMemory
  i32.const 34480
  global.set $~lib/rt/tlsf/ROOT
 )
 (func $~lib/rt/itcms/step (result i32)
  (local $0 i32)
  (local $1 i32)
  (local $2 i32)
  block $break|0
   block $case2|0
    block $case1|0
     block $case0|0
      global.get $~lib/rt/itcms/state
      br_table $case0|0 $case1|0 $case2|0 $break|0
     end
     i32.const 1
     global.set $~lib/rt/itcms/state
     i32.const 0
     global.set $~lib/rt/itcms/visitCount
     call $~lib/rt/itcms/visitRoots
     global.get $~lib/rt/itcms/toSpace
     global.set $~lib/rt/itcms/iter
     global.get $~lib/rt/itcms/visitCount
     return
    end
    global.get $~lib/rt/itcms/white
    i32.eqz
    local.set $1
    global.get $~lib/rt/itcms/iter
    i32.load offset=4
    i32.const -4
    i32.and
    local.set $0
    loop $while-continue|1
     local.get $0
     global.get $~lib/rt/itcms/toSpace
     i32.ne
     if
      local.get $0
      global.set $~lib/rt/itcms/iter
      local.get $1
      local.get $0
      i32.load offset=4
      local.tee $2
      i32.const 3
      i32.and
      i32.ne
      if
       local.get $0
       local.get $2
       i32.const -4
       i32.and
       local.get $1
       i32.or
       i32.store offset=4
       i32.const 0
       global.set $~lib/rt/itcms/visitCount
       local.get $0
       i32.const 20
       i32.add
       call $~lib/rt/__visit_members
       global.get $~lib/rt/itcms/visitCount
       return
      end
      local.get $0
      i32.load offset=4
      i32.const -4
      i32.and
      local.set $0
      br $while-continue|1
     end
    end
    i32.const 0
    global.set $~lib/rt/itcms/visitCount
    call $~lib/rt/itcms/visitRoots
    global.get $~lib/rt/itcms/toSpace
    global.get $~lib/rt/itcms/iter
    i32.load offset=4
    i32.const -4
    i32.and
    i32.eq
    if
     global.get $~lib/memory/__stack_pointer
     local.set $0
     loop $while-continue|0
      local.get $0
      i32.const 34468
      i32.lt_u
      if
       local.get $0
       i32.load
       call $~lib/rt/itcms/__visit
       local.get $0
       i32.const 4
       i32.add
       local.set $0
       br $while-continue|0
      end
     end
     global.get $~lib/rt/itcms/iter
     i32.load offset=4
     i32.const -4
     i32.and
     local.set $0
     loop $while-continue|2
      local.get $0
      global.get $~lib/rt/itcms/toSpace
      i32.ne
      if
       local.get $1
       local.get $0
       i32.load offset=4
       local.tee $2
       i32.const 3
       i32.and
       i32.ne
       if
        local.get $0
        local.get $2
        i32.const -4
        i32.and
        local.get $1
        i32.or
        i32.store offset=4
        local.get $0
        i32.const 20
        i32.add
        call $~lib/rt/__visit_members
       end
       local.get $0
       i32.load offset=4
       i32.const -4
       i32.and
       local.set $0
       br $while-continue|2
      end
     end
     global.get $~lib/rt/itcms/fromSpace
     local.set $0
     global.get $~lib/rt/itcms/toSpace
     global.set $~lib/rt/itcms/fromSpace
     local.get $0
     global.set $~lib/rt/itcms/toSpace
     local.get $1
     global.set $~lib/rt/itcms/white
     local.get $0
     i32.load offset=4
     i32.const -4
     i32.and
     global.set $~lib/rt/itcms/iter
     i32.const 2
     global.set $~lib/rt/itcms/state
    end
    global.get $~lib/rt/itcms/visitCount
    return
   end
   global.get $~lib/rt/itcms/iter
   local.tee $0
   global.get $~lib/rt/itcms/toSpace
   i32.ne
   if
    local.get $0
    i32.load offset=4
    i32.const -4
    i32.and
    global.set $~lib/rt/itcms/iter
    local.get $0
    i32.const 34468
    i32.lt_u
    if
     local.get $0
     i32.const 0
     i32.store offset=4
     local.get $0
     i32.const 0
     i32.store offset=8
    else
     global.get $~lib/rt/itcms/total
     local.get $0
     i32.load
     i32.const -4
     i32.and
     i32.const 4
     i32.add
     i32.sub
     global.set $~lib/rt/itcms/total
     local.get $0
     i32.const 4
     i32.add
     local.tee $0
     i32.const 34468
     i32.ge_u
     if
      global.get $~lib/rt/tlsf/ROOT
      i32.eqz
      if
       call $~lib/rt/tlsf/initialize
      end
      local.get $0
      i32.const 4
      i32.sub
      local.set $1
      local.get $0
      i32.const 15
      i32.and
      i32.const 1
      local.get $0
      select
      if (result i32)
       i32.const 1
      else
       local.get $1
       i32.load
       i32.const 1
       i32.and
      end
      drop
      local.get $1
      local.get $1
      i32.load
      i32.const 1
      i32.or
      i32.store
      global.get $~lib/rt/tlsf/ROOT
      local.get $1
      call $~lib/rt/tlsf/insertBlock
     end
    end
    i32.const 10
    return
   end
   global.get $~lib/rt/itcms/toSpace
   global.get $~lib/rt/itcms/toSpace
   i32.store offset=4
   global.get $~lib/rt/itcms/toSpace
   global.get $~lib/rt/itcms/toSpace
   i32.store offset=8
   i32.const 0
   global.set $~lib/rt/itcms/state
  end
  i32.const 0
 )
 (func $~lib/rt/tlsf/searchBlock (param $0 i32) (param $1 i32) (result i32)
  (local $2 i32)
  local.get $1
  i32.const 256
  i32.lt_u
  if
   local.get $1
   i32.const 4
   i32.shr_u
   local.set $1
  else
   local.get $1
   i32.const 536870910
   i32.lt_u
   if
    local.get $1
    i32.const 1
    i32.const 27
    local.get $1
    i32.clz
    i32.sub
    i32.shl
    i32.add
    i32.const 1
    i32.sub
    local.set $1
   end
   local.get $1
   i32.const 31
   local.get $1
   i32.clz
   i32.sub
   local.tee $2
   i32.const 4
   i32.sub
   i32.shr_u
   i32.const 16
   i32.xor
   local.set $1
   local.get $2
   i32.const 7
   i32.sub
   local.set $2
  end
  local.get $0
  local.get $2
  i32.const 2
  i32.shl
  i32.add
  i32.load offset=4
  i32.const -1
  local.get $1
  i32.shl
  i32.and
  local.tee $1
  if (result i32)
   local.get $0
   local.get $1
   i32.ctz
   local.get $2
   i32.const 4
   i32.shl
   i32.add
   i32.const 2
   i32.shl
   i32.add
   i32.load offset=96
  else
   local.get $0
   i32.load
   i32.const -1
   local.get $2
   i32.const 1
   i32.add
   i32.shl
   i32.and
   local.tee $1
   if (result i32)
    local.get $0
    local.get $0
    local.get $1
    i32.ctz
    local.tee $0
    i32.const 2
    i32.shl
    i32.add
    i32.load offset=4
    i32.ctz
    local.get $0
    i32.const 4
    i32.shl
    i32.add
    i32.const 2
    i32.shl
    i32.add
    i32.load offset=96
   else
    i32.const 0
   end
  end
 )
 (func $~lib/rt/itcms/__new (param $0 i32) (param $1 i32) (result i32)
  (local $2 i32)
  (local $3 i32)
  (local $4 i32)
  (local $5 i32)
  (local $6 i32)
  local.get $0
  i32.const 1073741804
  i32.ge_u
  if
   i32.const 1152
   i32.const 1216
   i32.const 261
   i32.const 31
   call $~lib/builtins/abort
   unreachable
  end
  global.get $~lib/rt/itcms/total
  global.get $~lib/rt/itcms/threshold
  i32.ge_u
  if
   block $__inlined_func$~lib/rt/itcms/interrupt$69
    i32.const 2048
    local.set $2
    loop $do-loop|0
     local.get $2
     call $~lib/rt/itcms/step
     i32.sub
     local.set $2
     global.get $~lib/rt/itcms/state
     i32.eqz
     if
      global.get $~lib/rt/itcms/total
      i32.const 1
      i32.shl
      i32.const 1024
      i32.add
      global.set $~lib/rt/itcms/threshold
      br $__inlined_func$~lib/rt/itcms/interrupt$69
     end
     local.get $2
     i32.const 0
     i32.gt_s
     br_if $do-loop|0
    end
    global.get $~lib/rt/itcms/total
    global.get $~lib/rt/itcms/total
    global.get $~lib/rt/itcms/threshold
    i32.sub
    i32.const 1024
    i32.lt_u
    i32.const 10
    i32.shl
    i32.add
    global.set $~lib/rt/itcms/threshold
   end
  end
  global.get $~lib/rt/tlsf/ROOT
  i32.eqz
  if
   call $~lib/rt/tlsf/initialize
  end
  global.get $~lib/rt/tlsf/ROOT
  local.set $3
  local.get $0
  i32.const 16
  i32.add
  local.tee $2
  i32.const 1073741820
  i32.gt_u
  if
   i32.const 1152
   i32.const 1488
   i32.const 461
   i32.const 29
   call $~lib/builtins/abort
   unreachable
  end
  local.get $3
  local.get $2
  i32.const 12
  i32.le_u
  if (result i32)
   i32.const 12
  else
   local.get $2
   i32.const 19
   i32.add
   i32.const -16
   i32.and
   i32.const 4
   i32.sub
  end
  local.tee $5
  call $~lib/rt/tlsf/searchBlock
  local.tee $2
  i32.eqz
  if
   memory.size
   local.tee $2
   local.get $5
   i32.const 256
   i32.ge_u
   if (result i32)
    local.get $5
    i32.const 536870910
    i32.lt_u
    if (result i32)
     local.get $5
     i32.const 1
     i32.const 27
     local.get $5
     i32.clz
     i32.sub
     i32.shl
     i32.add
     i32.const 1
     i32.sub
    else
     local.get $5
    end
   else
    local.get $5
   end
   i32.const 4
   local.get $3
   i32.load offset=1568
   local.get $2
   i32.const 16
   i32.shl
   i32.const 4
   i32.sub
   i32.ne
   i32.shl
   i32.add
   i32.const 65535
   i32.add
   i32.const -65536
   i32.and
   i32.const 16
   i32.shr_u
   local.tee $4
   local.get $2
   local.get $4
   i32.gt_s
   select
   memory.grow
   i32.const 0
   i32.lt_s
   if
    local.get $4
    memory.grow
    i32.const 0
    i32.lt_s
    if
     unreachable
    end
   end
   local.get $3
   local.get $2
   i32.const 16
   i32.shl
   memory.size
   i64.extend_i32_s
   i64.const 16
   i64.shl
   call $~lib/rt/tlsf/addMemory
   local.get $3
   local.get $5
   call $~lib/rt/tlsf/searchBlock
   local.set $2
  end
  local.get $2
  i32.load
  drop
  local.get $3
  local.get $2
  call $~lib/rt/tlsf/removeBlock
  local.get $2
  i32.load
  local.tee $6
  i32.const -4
  i32.and
  local.get $5
  i32.sub
  local.tee $4
  i32.const 16
  i32.ge_u
  if
   local.get $2
   local.get $5
   local.get $6
   i32.const 2
   i32.and
   i32.or
   i32.store
   local.get $2
   i32.const 4
   i32.add
   local.get $5
   i32.add
   local.tee $5
   local.get $4
   i32.const 4
   i32.sub
   i32.const 1
   i32.or
   i32.store
   local.get $3
   local.get $5
   call $~lib/rt/tlsf/insertBlock
  else
   local.get $2
   local.get $6
   i32.const -2
   i32.and
   i32.store
   local.get $2
   i32.const 4
   i32.add
   local.get $2
   i32.load
   i32.const -4
   i32.and
   i32.add
   local.tee $3
   local.get $3
   i32.load
   i32.const -3
   i32.and
   i32.store
  end
  local.get $2
  local.get $1
  i32.store offset=12
  local.get $2
  local.get $0
  i32.store offset=16
  global.get $~lib/rt/itcms/fromSpace
  local.tee $1
  i32.load offset=8
  local.set $3
  local.get $2
  local.get $1
  global.get $~lib/rt/itcms/white
  i32.or
  i32.store offset=4
  local.get $2
  local.get $3
  i32.store offset=8
  local.get $3
  local.get $2
  local.get $3
  i32.load offset=4
  i32.const 3
  i32.and
  i32.or
  i32.store offset=4
  local.get $1
  local.get $2
  i32.store offset=8
  global.get $~lib/rt/itcms/total
  local.get $2
  i32.load
  i32.const -4
  i32.and
  i32.const 4
  i32.add
  i32.add
  global.set $~lib/rt/itcms/total
  local.get $2
  i32.const 20
  i32.add
  local.tee $1
  i32.const 0
  local.get $0
  memory.fill
  local.get $1
 )
 (func $~lib/rt/itcms/__link (param $0 i32) (param $1 i32) (param $2 i32)
  (local $3 i32)
  local.get $1
  i32.eqz
  if
   return
  end
  global.get $~lib/rt/itcms/white
  local.get $1
  i32.const 20
  i32.sub
  local.tee $1
  i32.load offset=4
  i32.const 3
  i32.and
  i32.eq
  if
   local.get $0
   i32.const 20
   i32.sub
   local.tee $0
   i32.load offset=4
   i32.const 3
   i32.and
   local.tee $3
   global.get $~lib/rt/itcms/white
   i32.eqz
   i32.eq
   if
    local.get $0
    local.get $1
    local.get $2
    select
    call $~lib/rt/itcms/Object#makeGray
   else
    global.get $~lib/rt/itcms/state
    i32.const 1
    i32.eq
    local.get $3
    i32.const 3
    i32.eq
    i32.and
    if
     local.get $1
     call $~lib/rt/itcms/Object#makeGray
    end
   end
  end
 )
 (func $assembly/pretext-layout/clearPreparedStates
  call $~lib/array/Array<assembly/pretext-layout/PreparedState>#constructor
  global.set $assembly/pretext-layout/preparedStates
 )
 (func $assembly/pretext-layout/layoutHeight (param $0 i32) (param $1 f64) (param $2 f64) (result f64)
  local.get $0
  local.get $1
  call $assembly/pretext-layout/countPreparedLines
  f64.convert_i32_s
  local.get $2
  f64.mul
 )
 (func $~lib/rt/itcms/__pin (param $0 i32) (result i32)
  (local $1 i32)
  (local $2 i32)
  (local $3 i32)
  local.get $0
  if
   local.get $0
   i32.const 20
   i32.sub
   local.tee $1
   i32.load offset=4
   i32.const 3
   i32.and
   i32.const 3
   i32.eq
   if
    i32.const 1552
    i32.const 1216
    i32.const 338
    i32.const 7
    call $~lib/builtins/abort
    unreachable
   end
   block $__inlined_func$~lib/rt/itcms/Object#unlink$2
    local.get $1
    i32.load offset=4
    i32.const -4
    i32.and
    local.tee $2
    i32.eqz
    if
     local.get $1
     i32.load offset=8
     drop
     br $__inlined_func$~lib/rt/itcms/Object#unlink$2
    end
    local.get $2
    local.get $1
    i32.load offset=8
    local.tee $3
    i32.store offset=8
    local.get $3
    local.get $2
    local.get $3
    i32.load offset=4
    i32.const 3
    i32.and
    i32.or
    i32.store offset=4
   end
   global.get $~lib/rt/itcms/pinSpace
   local.tee $2
   i32.load offset=8
   local.set $3
   local.get $1
   local.get $2
   i32.const 3
   i32.or
   i32.store offset=4
   local.get $1
   local.get $3
   i32.store offset=8
   local.get $3
   local.get $1
   local.get $3
   i32.load offset=4
   i32.const 3
   i32.and
   i32.or
   i32.store offset=4
   local.get $2
   local.get $1
   i32.store offset=8
  end
  local.get $0
 )
 (func $~lib/rt/itcms/__unpin (param $0 i32)
  (local $1 i32)
  (local $2 i32)
  local.get $0
  i32.eqz
  if
   return
  end
  local.get $0
  i32.const 20
  i32.sub
  local.tee $0
  i32.load offset=4
  i32.const 3
  i32.and
  i32.const 3
  i32.ne
  if
   i32.const 1616
   i32.const 1216
   i32.const 352
   i32.const 5
   call $~lib/builtins/abort
   unreachable
  end
  global.get $~lib/rt/itcms/state
  i32.const 1
  i32.eq
  if
   local.get $0
   call $~lib/rt/itcms/Object#makeGray
  else
   block $__inlined_func$~lib/rt/itcms/Object#unlink$3
    local.get $0
    i32.load offset=4
    i32.const -4
    i32.and
    local.tee $1
    i32.eqz
    if
     local.get $0
     i32.load offset=8
     drop
     br $__inlined_func$~lib/rt/itcms/Object#unlink$3
    end
    local.get $1
    local.get $0
    i32.load offset=8
    local.tee $2
    i32.store offset=8
    local.get $2
    local.get $1
    local.get $2
    i32.load offset=4
    i32.const 3
    i32.and
    i32.or
    i32.store offset=4
   end
   global.get $~lib/rt/itcms/fromSpace
   local.tee $1
   i32.load offset=8
   local.set $2
   local.get $0
   local.get $1
   global.get $~lib/rt/itcms/white
   i32.or
   i32.store offset=4
   local.get $0
   local.get $2
   i32.store offset=8
   local.get $2
   local.get $0
   local.get $2
   i32.load offset=4
   i32.const 3
   i32.and
   i32.or
   i32.store offset=4
   local.get $1
   local.get $0
   i32.store offset=8
  end
 )
 (func $~lib/rt/itcms/__collect
  global.get $~lib/rt/itcms/state
  i32.const 0
  i32.gt_s
  if
   loop $while-continue|0
    global.get $~lib/rt/itcms/state
    if
     call $~lib/rt/itcms/step
     drop
     br $while-continue|0
    end
   end
  end
  call $~lib/rt/itcms/step
  drop
  loop $while-continue|1
   global.get $~lib/rt/itcms/state
   if
    call $~lib/rt/itcms/step
    drop
    br $while-continue|1
   end
  end
  global.get $~lib/rt/itcms/total
  i64.extend_i32_u
  i64.const 200
  i64.mul
  i64.const 100
  i64.div_u
  i32.wrap_i64
  i32.const 1024
  i32.add
  global.set $~lib/rt/itcms/threshold
 )
 (func $~lib/rt/__visit_members (param $0 i32)
  (local $1 i32)
  (local $2 i32)
  (local $3 i32)
  block $folding-inner0
   block $invalid
    block $~lib/array/Array<assembly/pretext-layout/PreparedState>
     block $assembly/pretext-layout/PreparedState
      block $~lib/string/String
       block $~lib/arraybuffer/ArrayBuffer
        block $~lib/object/Object
         local.get $0
         i32.const 8
         i32.sub
         i32.load
         br_table $~lib/object/Object $~lib/arraybuffer/ArrayBuffer $~lib/string/String $folding-inner0 $assembly/pretext-layout/PreparedState $folding-inner0 $folding-inner0 $~lib/array/Array<assembly/pretext-layout/PreparedState> $invalid
        end
        return
       end
       return
      end
      return
     end
     local.get $0
     i32.load
     call $~lib/rt/itcms/__visit
     local.get $0
     i32.load offset=4
     call $~lib/rt/itcms/__visit
     local.get $0
     i32.load offset=8
     call $~lib/rt/itcms/__visit
     local.get $0
     i32.load offset=12
     call $~lib/rt/itcms/__visit
     local.get $0
     i32.load offset=16
     call $~lib/rt/itcms/__visit
     local.get $0
     i32.load offset=20
     call $~lib/rt/itcms/__visit
     local.get $0
     i32.load offset=24
     call $~lib/rt/itcms/__visit
     return
    end
    global.get $~lib/memory/__stack_pointer
    i32.const 4
    i32.sub
    global.set $~lib/memory/__stack_pointer
    global.get $~lib/memory/__stack_pointer
    i32.const 1700
    i32.lt_s
    if
     i32.const 34496
     i32.const 34544
     i32.const 1
     i32.const 1
     call $~lib/builtins/abort
     unreachable
    end
    global.get $~lib/memory/__stack_pointer
    i32.const 0
    i32.store
    global.get $~lib/memory/__stack_pointer
    local.get $0
    i32.store
    local.get $0
    i32.load offset=4
    local.set $1
    global.get $~lib/memory/__stack_pointer
    local.get $0
    i32.store
    local.get $1
    local.get $0
    i32.load offset=12
    i32.const 2
    i32.shl
    i32.add
    local.set $2
    loop $while-continue|0
     local.get $1
     local.get $2
     i32.lt_u
     if
      local.get $1
      i32.load
      local.tee $3
      if
       local.get $3
       call $~lib/rt/itcms/__visit
      end
      local.get $1
      i32.const 4
      i32.add
      local.set $1
      br $while-continue|0
     end
    end
    global.get $~lib/memory/__stack_pointer
    local.get $0
    i32.store
    local.get $0
    i32.load
    call $~lib/rt/itcms/__visit
    global.get $~lib/memory/__stack_pointer
    i32.const 4
    i32.add
    global.set $~lib/memory/__stack_pointer
    return
   end
   unreachable
  end
  local.get $0
  i32.load
  call $~lib/rt/itcms/__visit
 )
 (func $~start
  memory.size
  i32.const 16
  i32.shl
  i32.const 34468
  i32.sub
  i32.const 1
  i32.shr_u
  global.set $~lib/rt/itcms/threshold
  i32.const 1268
  i32.const 1264
  i32.store
  i32.const 1272
  i32.const 1264
  i32.store
  i32.const 1264
  global.set $~lib/rt/itcms/pinSpace
  i32.const 1300
  i32.const 1296
  i32.store
  i32.const 1304
  i32.const 1296
  i32.store
  i32.const 1296
  global.set $~lib/rt/itcms/toSpace
  i32.const 1444
  i32.const 1440
  i32.store
  i32.const 1448
  i32.const 1440
  i32.store
  i32.const 1440
  global.set $~lib/rt/itcms/fromSpace
  call $~lib/array/Array<assembly/pretext-layout/PreparedState>#constructor
  global.set $assembly/pretext-layout/preparedStates
 )
 (func $~lib/array/Array<assembly/pretext-layout/PreparedState>#constructor (result i32)
  (local $0 i32)
  (local $1 i32)
  global.get $~lib/memory/__stack_pointer
  i32.const 16
  i32.sub
  global.set $~lib/memory/__stack_pointer
  global.get $~lib/memory/__stack_pointer
  i32.const 1700
  i32.lt_s
  if
   i32.const 34496
   i32.const 34544
   i32.const 1
   i32.const 1
   call $~lib/builtins/abort
   unreachable
  end
  global.get $~lib/memory/__stack_pointer
  i64.const 0
  i64.store
  global.get $~lib/memory/__stack_pointer
  i64.const 0
  i64.store offset=8
  global.get $~lib/memory/__stack_pointer
  i32.const 16
  i32.const 7
  call $~lib/rt/itcms/__new
  local.tee $0
  i32.store
  global.get $~lib/memory/__stack_pointer
  local.get $0
  i32.store offset=4
  local.get $0
  i32.const 0
  i32.store
  local.get $0
  i32.const 0
  i32.const 0
  call $~lib/rt/itcms/__link
  global.get $~lib/memory/__stack_pointer
  local.get $0
  i32.store offset=4
  local.get $0
  i32.const 0
  i32.store offset=4
  global.get $~lib/memory/__stack_pointer
  local.get $0
  i32.store offset=4
  local.get $0
  i32.const 0
  i32.store offset=8
  global.get $~lib/memory/__stack_pointer
  local.get $0
  i32.store offset=4
  local.get $0
  i32.const 0
  i32.store offset=12
  global.get $~lib/memory/__stack_pointer
  i32.const 32
  i32.const 1
  call $~lib/rt/itcms/__new
  local.tee $1
  i32.store offset=8
  global.get $~lib/memory/__stack_pointer
  local.get $0
  i32.store offset=4
  global.get $~lib/memory/__stack_pointer
  local.get $1
  i32.store offset=12
  local.get $0
  local.get $1
  i32.store
  local.get $0
  local.get $1
  i32.const 0
  call $~lib/rt/itcms/__link
  global.get $~lib/memory/__stack_pointer
  local.get $0
  i32.store offset=4
  local.get $0
  local.get $1
  i32.store offset=4
  global.get $~lib/memory/__stack_pointer
  local.get $0
  i32.store offset=4
  local.get $0
  i32.const 32
  i32.store offset=8
  global.get $~lib/memory/__stack_pointer
  local.get $0
  i32.store offset=4
  local.get $0
  i32.const 0
  i32.store offset=12
  global.get $~lib/memory/__stack_pointer
  i32.const 16
  i32.add
  global.set $~lib/memory/__stack_pointer
  local.get $0
 )
 (func $~lib/array/Array<assembly/pretext-layout/PreparedState>#get:length (param $0 i32) (result i32)
  global.get $~lib/memory/__stack_pointer
  i32.const 4
  i32.sub
  global.set $~lib/memory/__stack_pointer
  global.get $~lib/memory/__stack_pointer
  i32.const 1700
  i32.lt_s
  if
   i32.const 34496
   i32.const 34544
   i32.const 1
   i32.const 1
   call $~lib/builtins/abort
   unreachable
  end
  global.get $~lib/memory/__stack_pointer
  i32.const 0
  i32.store
  global.get $~lib/memory/__stack_pointer
  local.get $0
  i32.store
  local.get $0
  i32.load offset=12
  global.get $~lib/memory/__stack_pointer
  i32.const 4
  i32.add
  global.set $~lib/memory/__stack_pointer
 )
 (func $assembly/pretext-layout/createPreparedState (param $0 i32) (param $1 i32) (param $2 i32) (param $3 i32) (param $4 i32) (param $5 i32) (param $6 i32) (param $7 i32) (param $8 f64) (param $9 f64) (param $10 f64) (param $11 i32) (param $12 i32) (result i32)
  (local $13 i32)
  (local $14 i32)
  global.get $~lib/memory/__stack_pointer
  i32.const 36
  i32.sub
  global.set $~lib/memory/__stack_pointer
  block $folding-inner1
   global.get $~lib/memory/__stack_pointer
   i32.const 1700
   i32.lt_s
   br_if $folding-inner1
   global.get $~lib/memory/__stack_pointer
   i32.const 0
   i32.const 36
   memory.fill
   global.get $~lib/memory/__stack_pointer
   global.get $assembly/pretext-layout/preparedStates
   local.tee $14
   i32.store
   global.get $~lib/memory/__stack_pointer
   local.get $0
   i32.store offset=8
   global.get $~lib/memory/__stack_pointer
   local.get $1
   i32.store offset=12
   global.get $~lib/memory/__stack_pointer
   local.get $2
   i32.store offset=16
   global.get $~lib/memory/__stack_pointer
   local.get $3
   i32.store offset=20
   global.get $~lib/memory/__stack_pointer
   local.get $4
   i32.store offset=24
   global.get $~lib/memory/__stack_pointer
   local.get $5
   i32.store offset=28
   global.get $~lib/memory/__stack_pointer
   local.get $6
   i32.store offset=32
   global.get $~lib/memory/__stack_pointer
   i32.const 12
   i32.sub
   global.set $~lib/memory/__stack_pointer
   global.get $~lib/memory/__stack_pointer
   i32.const 1700
   i32.lt_s
   br_if $folding-inner1
   global.get $~lib/memory/__stack_pointer
   i64.const 0
   i64.store
   global.get $~lib/memory/__stack_pointer
   i32.const 0
   i32.store offset=8
   global.get $~lib/memory/__stack_pointer
   i32.const 58
   i32.const 4
   call $~lib/rt/itcms/__new
   local.tee $13
   i32.store
   global.get $~lib/memory/__stack_pointer
   local.get $13
   i32.store offset=4
   global.get $~lib/memory/__stack_pointer
   local.get $0
   i32.store offset=8
   local.get $13
   local.get $0
   i32.store
   local.get $13
   local.get $0
   i32.const 0
   call $~lib/rt/itcms/__link
   global.get $~lib/memory/__stack_pointer
   local.get $13
   i32.store offset=4
   global.get $~lib/memory/__stack_pointer
   local.get $1
   i32.store offset=8
   local.get $13
   local.get $1
   i32.store offset=4
   local.get $13
   local.get $1
   i32.const 0
   call $~lib/rt/itcms/__link
   global.get $~lib/memory/__stack_pointer
   local.get $13
   i32.store offset=4
   global.get $~lib/memory/__stack_pointer
   local.get $2
   i32.store offset=8
   local.get $13
   local.get $2
   i32.store offset=8
   local.get $13
   local.get $2
   i32.const 0
   call $~lib/rt/itcms/__link
   global.get $~lib/memory/__stack_pointer
   local.get $13
   i32.store offset=4
   global.get $~lib/memory/__stack_pointer
   local.get $3
   i32.store offset=8
   local.get $13
   local.get $3
   i32.store offset=12
   local.get $13
   local.get $3
   i32.const 0
   call $~lib/rt/itcms/__link
   global.get $~lib/memory/__stack_pointer
   local.get $13
   i32.store offset=4
   global.get $~lib/memory/__stack_pointer
   local.get $4
   i32.store offset=8
   local.get $13
   local.get $4
   i32.store offset=16
   local.get $13
   local.get $4
   i32.const 0
   call $~lib/rt/itcms/__link
   global.get $~lib/memory/__stack_pointer
   local.get $13
   i32.store offset=4
   global.get $~lib/memory/__stack_pointer
   local.get $5
   i32.store offset=8
   local.get $13
   local.get $5
   i32.store offset=20
   local.get $13
   local.get $5
   i32.const 0
   call $~lib/rt/itcms/__link
   global.get $~lib/memory/__stack_pointer
   local.get $13
   i32.store offset=4
   global.get $~lib/memory/__stack_pointer
   local.get $6
   i32.store offset=8
   local.get $13
   local.get $6
   i32.store offset=24
   local.get $13
   local.get $6
   i32.const 0
   call $~lib/rt/itcms/__link
   global.get $~lib/memory/__stack_pointer
   local.get $13
   i32.store offset=4
   local.get $13
   local.get $7
   i32.store8 offset=28
   global.get $~lib/memory/__stack_pointer
   local.get $13
   i32.store offset=4
   local.get $13
   local.get $8
   f64.store offset=32
   global.get $~lib/memory/__stack_pointer
   local.get $13
   i32.store offset=4
   local.get $13
   local.get $9
   f64.store offset=40
   global.get $~lib/memory/__stack_pointer
   local.get $13
   i32.store offset=4
   local.get $13
   local.get $10
   f64.store offset=48
   global.get $~lib/memory/__stack_pointer
   local.get $13
   i32.store offset=4
   local.get $13
   local.get $11
   i32.store8 offset=56
   global.get $~lib/memory/__stack_pointer
   local.get $13
   i32.store offset=4
   local.get $13
   local.get $12
   i32.store8 offset=57
   global.get $~lib/memory/__stack_pointer
   i32.const 12
   i32.add
   global.set $~lib/memory/__stack_pointer
   global.get $~lib/memory/__stack_pointer
   local.get $13
   i32.store offset=4
   global.get $~lib/memory/__stack_pointer
   i32.const 4
   i32.sub
   global.set $~lib/memory/__stack_pointer
   global.get $~lib/memory/__stack_pointer
   i32.const 1700
   i32.lt_s
   br_if $folding-inner1
   global.get $~lib/memory/__stack_pointer
   i32.const 0
   i32.store
   global.get $~lib/memory/__stack_pointer
   local.get $14
   i32.store
   local.get $14
   i32.load offset=12
   local.tee $2
   i32.const 1
   i32.add
   local.tee $3
   local.set $0
   global.get $~lib/memory/__stack_pointer
   i32.const 4
   i32.sub
   global.set $~lib/memory/__stack_pointer
   global.get $~lib/memory/__stack_pointer
   i32.const 1700
   i32.lt_s
   br_if $folding-inner1
   global.get $~lib/memory/__stack_pointer
   i32.const 0
   i32.store
   global.get $~lib/memory/__stack_pointer
   local.get $14
   i32.store
   local.get $0
   local.get $14
   i32.load offset=8
   local.tee $1
   i32.const 2
   i32.shr_u
   i32.gt_u
   if
    local.get $0
    i32.const 268435455
    i32.gt_u
    if
     i32.const 1056
     i32.const 1104
     i32.const 19
     i32.const 48
     call $~lib/builtins/abort
     unreachable
    end
    global.get $~lib/memory/__stack_pointer
    local.get $14
    i32.store
    block $__inlined_func$~lib/rt/itcms/__renew$239
     i32.const 1073741820
     local.get $1
     i32.const 1
     i32.shl
     local.tee $1
     local.get $1
     i32.const 1073741820
     i32.ge_u
     select
     local.tee $1
     i32.const 8
     local.get $0
     local.get $0
     i32.const 8
     i32.le_u
     select
     i32.const 2
     i32.shl
     local.tee $0
     local.get $0
     local.get $1
     i32.lt_u
     select
     local.tee $4
     local.get $14
     i32.load
     local.tee $1
     i32.const 20
     i32.sub
     local.tee $5
     i32.load
     i32.const -4
     i32.and
     i32.const 16
     i32.sub
     i32.le_u
     if
      local.get $5
      local.get $4
      i32.store offset=16
      local.get $1
      local.set $0
      br $__inlined_func$~lib/rt/itcms/__renew$239
     end
     local.get $4
     local.get $5
     i32.load offset=12
     call $~lib/rt/itcms/__new
     local.tee $0
     local.get $1
     local.get $4
     local.get $5
     i32.load offset=16
     local.tee $5
     local.get $4
     local.get $5
     i32.lt_u
     select
     memory.copy
    end
    local.get $0
    local.get $1
    i32.ne
    if
     local.get $14
     local.get $0
     i32.store
     local.get $14
     local.get $0
     i32.store offset=4
     local.get $14
     local.get $0
     i32.const 0
     call $~lib/rt/itcms/__link
    end
    local.get $14
    local.get $4
    i32.store offset=8
   end
   global.get $~lib/memory/__stack_pointer
   i32.const 4
   i32.add
   global.set $~lib/memory/__stack_pointer
   global.get $~lib/memory/__stack_pointer
   local.get $14
   i32.store
   local.get $14
   i32.load offset=4
   local.get $2
   i32.const 2
   i32.shl
   i32.add
   local.get $13
   i32.store
   local.get $14
   local.get $13
   i32.const 1
   call $~lib/rt/itcms/__link
   global.get $~lib/memory/__stack_pointer
   local.get $14
   i32.store
   local.get $14
   local.get $3
   i32.store offset=12
   global.get $~lib/memory/__stack_pointer
   i32.const 4
   i32.add
   global.set $~lib/memory/__stack_pointer
   global.get $~lib/memory/__stack_pointer
   global.get $assembly/pretext-layout/preparedStates
   local.tee $0
   i32.store
   local.get $0
   call $~lib/array/Array<assembly/pretext-layout/PreparedState>#get:length
   i32.const 1
   i32.sub
   global.get $~lib/memory/__stack_pointer
   i32.const 36
   i32.add
   global.set $~lib/memory/__stack_pointer
   return
  end
  i32.const 34496
  i32.const 34544
  i32.const 1
  i32.const 1
  call $~lib/builtins/abort
  unreachable
 )
 (func $~lib/typedarray/Float64Array#get:length (param $0 i32) (result i32)
  global.get $~lib/memory/__stack_pointer
  i32.const 4
  i32.sub
  global.set $~lib/memory/__stack_pointer
  global.get $~lib/memory/__stack_pointer
  i32.const 1700
  i32.lt_s
  if
   i32.const 34496
   i32.const 34544
   i32.const 1
   i32.const 1
   call $~lib/builtins/abort
   unreachable
  end
  global.get $~lib/memory/__stack_pointer
  i32.const 0
  i32.store
  global.get $~lib/memory/__stack_pointer
  local.get $0
  i32.store
  local.get $0
  i32.load offset=8
  i32.const 3
  i32.shr_u
  global.get $~lib/memory/__stack_pointer
  i32.const 4
  i32.add
  global.set $~lib/memory/__stack_pointer
 )
 (func $~lib/typedarray/Float64Array#__uget (param $0 i32) (param $1 i32) (result f64)
  (local $2 f64)
  global.get $~lib/memory/__stack_pointer
  i32.const 4
  i32.sub
  global.set $~lib/memory/__stack_pointer
  global.get $~lib/memory/__stack_pointer
  i32.const 1700
  i32.lt_s
  if
   i32.const 34496
   i32.const 34544
   i32.const 1
   i32.const 1
   call $~lib/builtins/abort
   unreachable
  end
  global.get $~lib/memory/__stack_pointer
  i32.const 0
  i32.store
  global.get $~lib/memory/__stack_pointer
  local.get $0
  i32.store
  local.get $0
  i32.load offset=4
  local.get $1
  i32.const 3
  i32.shl
  i32.add
  f64.load
  global.get $~lib/memory/__stack_pointer
  i32.const 4
  i32.add
  global.set $~lib/memory/__stack_pointer
 )
 (func $~lib/typedarray/Int32Array#__uget (param $0 i32) (param $1 i32) (result i32)
  global.get $~lib/memory/__stack_pointer
  i32.const 4
  i32.sub
  global.set $~lib/memory/__stack_pointer
  global.get $~lib/memory/__stack_pointer
  i32.const 1700
  i32.lt_s
  if
   i32.const 34496
   i32.const 34544
   i32.const 1
   i32.const 1
   call $~lib/builtins/abort
   unreachable
  end
  global.get $~lib/memory/__stack_pointer
  i32.const 0
  i32.store
  global.get $~lib/memory/__stack_pointer
  local.get $0
  i32.store
  local.get $0
  i32.load offset=4
  local.get $1
  i32.const 2
  i32.shl
  i32.add
  i32.load
  global.get $~lib/memory/__stack_pointer
  i32.const 4
  i32.add
  global.set $~lib/memory/__stack_pointer
 )
 (func $assembly/pretext-layout/getBreakableOffset (param $0 i32) (result i32)
  (local $1 i32)
  global.get $~lib/memory/__stack_pointer
  i32.const 12
  i32.sub
  global.set $~lib/memory/__stack_pointer
  global.get $~lib/memory/__stack_pointer
  i32.const 1700
  i32.lt_s
  if
   i32.const 34496
   i32.const 34544
   i32.const 1
   i32.const 1
   call $~lib/builtins/abort
   unreachable
  end
  global.get $~lib/memory/__stack_pointer
  i64.const 0
  i64.store
  global.get $~lib/memory/__stack_pointer
  i32.const 0
  i32.store offset=8
  global.get $~lib/memory/__stack_pointer
  global.get $assembly/pretext-layout/activeState
  local.tee $1
  i32.store
  global.get $~lib/memory/__stack_pointer
  local.get $1
  i32.store offset=8
  global.get $~lib/memory/__stack_pointer
  local.get $1
  i32.load offset=12
  local.tee $1
  i32.store offset=4
  local.get $1
  local.get $0
  i32.const 2
  i32.shl
  call $~lib/typedarray/Int32Array#__uget
  global.get $~lib/memory/__stack_pointer
  i32.const 12
  i32.add
  global.set $~lib/memory/__stack_pointer
 )
 (func $assembly/pretext-layout/getBreakableLength (param $0 i32) (result i32)
  (local $1 i32)
  global.get $~lib/memory/__stack_pointer
  i32.const 12
  i32.sub
  global.set $~lib/memory/__stack_pointer
  global.get $~lib/memory/__stack_pointer
  i32.const 1700
  i32.lt_s
  if
   i32.const 34496
   i32.const 34544
   i32.const 1
   i32.const 1
   call $~lib/builtins/abort
   unreachable
  end
  global.get $~lib/memory/__stack_pointer
  i64.const 0
  i64.store
  global.get $~lib/memory/__stack_pointer
  i32.const 0
  i32.store offset=8
  global.get $~lib/memory/__stack_pointer
  global.get $assembly/pretext-layout/activeState
  local.tee $1
  i32.store
  global.get $~lib/memory/__stack_pointer
  local.get $1
  i32.store offset=8
  global.get $~lib/memory/__stack_pointer
  local.get $1
  i32.load offset=12
  local.tee $1
  i32.store offset=4
  local.get $1
  local.get $0
  i32.const 2
  i32.shl
  i32.const 1
  i32.add
  call $~lib/typedarray/Int32Array#__uget
  global.get $~lib/memory/__stack_pointer
  i32.const 12
  i32.add
  global.set $~lib/memory/__stack_pointer
 )
 (func $assembly/pretext-layout/getBreakablePrefixOffset (param $0 i32) (result i32)
  (local $1 i32)
  global.get $~lib/memory/__stack_pointer
  i32.const 12
  i32.sub
  global.set $~lib/memory/__stack_pointer
  global.get $~lib/memory/__stack_pointer
  i32.const 1700
  i32.lt_s
  if
   i32.const 34496
   i32.const 34544
   i32.const 1
   i32.const 1
   call $~lib/builtins/abort
   unreachable
  end
  global.get $~lib/memory/__stack_pointer
  i64.const 0
  i64.store
  global.get $~lib/memory/__stack_pointer
  i32.const 0
  i32.store offset=8
  global.get $~lib/memory/__stack_pointer
  global.get $assembly/pretext-layout/activeState
  local.tee $1
  i32.store
  global.get $~lib/memory/__stack_pointer
  local.get $1
  i32.store offset=8
  global.get $~lib/memory/__stack_pointer
  local.get $1
  i32.load offset=12
  local.tee $1
  i32.store offset=4
  local.get $1
  local.get $0
  i32.const 2
  i32.shl
  i32.const 2
  i32.add
  call $~lib/typedarray/Int32Array#__uget
  global.get $~lib/memory/__stack_pointer
  i32.const 12
  i32.add
  global.set $~lib/memory/__stack_pointer
 )
 (func $assembly/pretext-layout/getBreakableAdvance (param $0 i32) (param $1 i32) (result f64)
  (local $2 f64)
  (local $3 i32)
  (local $4 i32)
  (local $5 f64)
  global.get $~lib/memory/__stack_pointer
  i32.const 12
  i32.sub
  global.set $~lib/memory/__stack_pointer
  global.get $~lib/memory/__stack_pointer
  i32.const 1700
  i32.lt_s
  if
   i32.const 34496
   i32.const 34544
   i32.const 1
   i32.const 1
   call $~lib/builtins/abort
   unreachable
  end
  global.get $~lib/memory/__stack_pointer
  i64.const 0
  i64.store
  global.get $~lib/memory/__stack_pointer
  i32.const 0
  i32.store offset=8
  global.get $~lib/memory/__stack_pointer
  global.get $assembly/pretext-layout/activeState
  local.tee $4
  i32.store
  global.get $~lib/memory/__stack_pointer
  local.get $4
  i32.store offset=4
  block $folding-inner0
   local.get $4
   i32.load8_u offset=56
   i32.eqz
   br_if $folding-inner0
   local.get $0
   call $assembly/pretext-layout/getBreakablePrefixOffset
   local.tee $3
   i32.const 0
   i32.lt_s
   br_if $folding-inner0
   global.get $~lib/memory/__stack_pointer
   local.get $4
   i32.store offset=8
   global.get $~lib/memory/__stack_pointer
   local.get $4
   i32.load offset=20
   local.tee $0
   i32.store offset=4
   local.get $0
   local.get $1
   local.get $3
   i32.add
   local.tee $0
   call $~lib/typedarray/Float64Array#__uget
   local.get $1
   i32.const 0
   i32.gt_s
   if (result f64)
    global.get $~lib/memory/__stack_pointer
    local.get $4
    i32.store offset=8
    global.get $~lib/memory/__stack_pointer
    local.get $4
    i32.load offset=20
    local.tee $1
    i32.store offset=4
    local.get $1
    local.get $0
    i32.const 1
    i32.sub
    call $~lib/typedarray/Float64Array#__uget
   else
    f64.const 0
   end
   global.get $~lib/memory/__stack_pointer
   i32.const 12
   i32.add
   global.set $~lib/memory/__stack_pointer
   f64.sub
   return
  end
  global.get $~lib/memory/__stack_pointer
  local.get $4
  i32.store offset=8
  global.get $~lib/memory/__stack_pointer
  local.get $4
  i32.load offset=16
  local.tee $3
  i32.store offset=4
  local.get $3
  local.get $0
  call $assembly/pretext-layout/getBreakableOffset
  local.get $1
  i32.add
  call $~lib/typedarray/Float64Array#__uget
  global.get $~lib/memory/__stack_pointer
  i32.const 12
  i32.add
  global.set $~lib/memory/__stack_pointer
 )
 (func $assembly/pretext-layout/countPreparedLinesSimple (param $0 i32) (param $1 f64) (result i32)
  (local $2 f64)
  (local $3 f64)
  (local $4 f64)
  (local $5 i32)
  (local $6 i32)
  (local $7 i32)
  (local $8 i32)
  (local $9 i32)
  (local $10 i32)
  global.get $~lib/memory/__stack_pointer
  i32.const 12
  i32.sub
  global.set $~lib/memory/__stack_pointer
  global.get $~lib/memory/__stack_pointer
  i32.const 1700
  i32.lt_s
  if
   i32.const 34496
   i32.const 34544
   i32.const 1
   i32.const 1
   call $~lib/builtins/abort
   unreachable
  end
  global.get $~lib/memory/__stack_pointer
  i64.const 0
  i64.store
  global.get $~lib/memory/__stack_pointer
  i32.const 0
  i32.store offset=8
  global.get $~lib/memory/__stack_pointer
  local.get $0
  i32.store
  global.get $~lib/memory/__stack_pointer
  local.get $0
  i32.load
  local.tee $8
  i32.store offset=4
  global.get $~lib/memory/__stack_pointer
  local.get $0
  i32.store
  global.get $~lib/memory/__stack_pointer
  local.get $0
  i32.load offset=8
  local.tee $9
  i32.store offset=8
  global.get $~lib/memory/__stack_pointer
  local.get $8
  i32.store
  local.get $8
  call $~lib/typedarray/Float64Array#get:length
  i32.eqz
  if
   global.get $~lib/memory/__stack_pointer
   i32.const 12
   i32.add
   global.set $~lib/memory/__stack_pointer
   i32.const 0
   return
  end
  loop $for-loop|0
   global.get $~lib/memory/__stack_pointer
   local.get $8
   i32.store
   local.get $8
   call $~lib/typedarray/Float64Array#get:length
   local.get $7
   i32.gt_s
   if
    global.get $~lib/memory/__stack_pointer
    local.get $8
    i32.store
    local.get $8
    local.get $7
    call $~lib/typedarray/Float64Array#__uget
    local.set $3
    global.get $~lib/memory/__stack_pointer
    local.get $9
    i32.store
    local.get $9
    local.get $7
    call $~lib/typedarray/Int32Array#__uget
    local.set $10
    block $for-continue|0
     local.get $6
     i32.eqz
     if
      local.get $1
      local.get $3
      f64.lt
      if (result i32)
       local.get $7
       call $assembly/pretext-layout/getBreakableOffset
       i32.const 0
       i32.ge_s
      else
       i32.const 0
      end
      if
       local.get $7
       call $assembly/pretext-layout/getBreakableLength
       local.set $10
       f64.const 0
       local.set $2
       i32.const 0
       local.set $6
       loop $for-loop|1
        local.get $6
        local.get $10
        i32.lt_s
        if
         local.get $7
         local.get $6
         call $assembly/pretext-layout/getBreakableAdvance
         local.set $3
         local.get $2
         f64.const 0
         f64.gt
         if (result i32)
          global.get $~lib/memory/__stack_pointer
          local.get $0
          i32.store
          local.get $2
          local.get $3
          f64.add
          local.get $1
          local.get $0
          f64.load offset=48
          f64.add
          f64.gt
         else
          i32.const 0
         end
         if (result f64)
          local.get $5
          i32.const 1
          i32.add
          local.set $5
          local.get $3
         else
          local.get $5
          i32.const 1
          i32.add
          local.get $5
          local.get $2
          f64.const 0
          f64.eq
          select
          local.set $5
          local.get $2
          local.get $3
          f64.add
         end
         local.set $2
         local.get $6
         i32.const 1
         i32.add
         local.set $6
         br $for-loop|1
        end
       end
      else
       local.get $3
       local.set $2
       local.get $5
       i32.const 1
       i32.add
       local.set $5
      end
      i32.const 1
      local.set $6
      br $for-continue|0
     end
     global.get $~lib/memory/__stack_pointer
     local.get $0
     i32.store
     local.get $2
     local.get $3
     f64.add
     local.tee $4
     local.get $1
     local.get $0
     f64.load offset=48
     f64.add
     f64.gt
     if
      local.get $10
      i32.const 1
      i32.eq
      br_if $for-continue|0
      local.get $1
      local.get $3
      f64.lt
      if (result i32)
       local.get $7
       call $assembly/pretext-layout/getBreakableOffset
       i32.const 0
       i32.ge_s
      else
       i32.const 0
      end
      if
       f64.const 0
       local.set $2
       local.get $7
       call $assembly/pretext-layout/getBreakableLength
       local.set $10
       i32.const 0
       local.set $6
       loop $for-loop|2
        local.get $6
        local.get $10
        i32.lt_s
        if
         local.get $7
         local.get $6
         call $assembly/pretext-layout/getBreakableAdvance
         local.set $3
         local.get $2
         f64.const 0
         f64.gt
         if (result i32)
          global.get $~lib/memory/__stack_pointer
          local.get $0
          i32.store
          local.get $2
          local.get $3
          f64.add
          local.get $1
          local.get $0
          f64.load offset=48
          f64.add
          f64.gt
         else
          i32.const 0
         end
         if (result f64)
          local.get $5
          i32.const 1
          i32.add
          local.set $5
          local.get $3
         else
          local.get $5
          i32.const 1
          i32.add
          local.get $5
          local.get $2
          f64.const 0
          f64.eq
          select
          local.set $5
          local.get $2
          local.get $3
          f64.add
         end
         local.set $2
         local.get $6
         i32.const 1
         i32.add
         local.set $6
         br $for-loop|2
        end
       end
      else
       local.get $3
       local.set $2
       local.get $5
       i32.const 1
       i32.add
       local.set $5
      end
      i32.const 1
      local.set $6
      br $for-continue|0
     end
     local.get $4
     local.set $2
    end
    local.get $7
    i32.const 1
    i32.add
    local.set $7
    br $for-loop|0
   end
  end
  local.get $6
  i32.eqz
  if
   global.get $~lib/memory/__stack_pointer
   i32.const 12
   i32.add
   global.set $~lib/memory/__stack_pointer
   local.get $5
   i32.const 1
   i32.add
   return
  end
  global.get $~lib/memory/__stack_pointer
  i32.const 12
  i32.add
  global.set $~lib/memory/__stack_pointer
  local.get $5
 )
 (func $~lib/typedarray/Int32Array#get:length (param $0 i32) (result i32)
  global.get $~lib/memory/__stack_pointer
  i32.const 4
  i32.sub
  global.set $~lib/memory/__stack_pointer
  global.get $~lib/memory/__stack_pointer
  i32.const 1700
  i32.lt_s
  if
   i32.const 34496
   i32.const 34544
   i32.const 1
   i32.const 1
   call $~lib/builtins/abort
   unreachable
  end
  global.get $~lib/memory/__stack_pointer
  i32.const 0
  i32.store
  global.get $~lib/memory/__stack_pointer
  local.get $0
  i32.store
  local.get $0
  i32.load offset=8
  i32.const 2
  i32.shr_u
  global.get $~lib/memory/__stack_pointer
  i32.const 4
  i32.add
  global.set $~lib/memory/__stack_pointer
 )
 (func $assembly/pretext-layout/appendBreakableSegmentFrom (param $0 i32) (param $1 i32)
  (local $2 f64)
  (local $3 i32)
  (local $4 i32)
  global.get $~lib/memory/__stack_pointer
  i32.const 8
  i32.sub
  global.set $~lib/memory/__stack_pointer
  global.get $~lib/memory/__stack_pointer
  i32.const 1700
  i32.lt_s
  if
   i32.const 34496
   i32.const 34544
   i32.const 1
   i32.const 1
   call $~lib/builtins/abort
   unreachable
  end
  global.get $~lib/memory/__stack_pointer
  i64.const 0
  i64.store
  global.get $~lib/memory/__stack_pointer
  global.get $assembly/pretext-layout/activeState
  local.tee $3
  i32.store
  local.get $0
  call $assembly/pretext-layout/getBreakableLength
  local.set $4
  loop $for-loop|0
   local.get $1
   local.get $4
   i32.lt_s
   if
    local.get $0
    local.get $1
    call $assembly/pretext-layout/getBreakableAdvance
    local.set $2
    block $for-continue|0
     global.get $assembly/pretext-layout/activeHasContent
     i32.eqz
     if
      i32.const 1
      global.set $assembly/pretext-layout/activeHasContent
      local.get $0
      global.set $assembly/pretext-layout/activeLineEndSegmentIndex
      local.get $1
      i32.const 1
      i32.add
      global.set $assembly/pretext-layout/activeLineEndGraphemeIndex
      local.get $2
      global.set $assembly/pretext-layout/activeLineW
      br $for-continue|0
     end
     global.get $~lib/memory/__stack_pointer
     local.get $3
     i32.store offset=4
     global.get $assembly/pretext-layout/activeLineW
     local.get $2
     f64.add
     global.get $assembly/pretext-layout/activeMaxWidth
     local.get $3
     f64.load offset=48
     f64.add
     f64.gt
     if
      global.get $assembly/pretext-layout/activeLineCount
      i32.const 1
      i32.add
      global.set $assembly/pretext-layout/activeLineCount
      f64.const 0
      global.set $assembly/pretext-layout/activeLineW
      i32.const 0
      global.set $assembly/pretext-layout/activeHasContent
      i32.const -1
      global.set $assembly/pretext-layout/activePendingBreakSegmentIndex
      f64.const 0
      global.set $assembly/pretext-layout/activePendingBreakFitWidth
      i32.const -1
      global.set $assembly/pretext-layout/activePendingBreakKind
      i32.const 1
      global.set $assembly/pretext-layout/activeHasContent
      local.get $0
      global.set $assembly/pretext-layout/activeLineEndSegmentIndex
      local.get $1
      i32.const 1
      i32.add
      global.set $assembly/pretext-layout/activeLineEndGraphemeIndex
      local.get $2
      global.set $assembly/pretext-layout/activeLineW
     else
      global.get $assembly/pretext-layout/activeLineW
      local.get $2
      f64.add
      global.set $assembly/pretext-layout/activeLineW
      local.get $0
      global.set $assembly/pretext-layout/activeLineEndSegmentIndex
      local.get $1
      i32.const 1
      i32.add
      global.set $assembly/pretext-layout/activeLineEndGraphemeIndex
     end
    end
    local.get $1
    i32.const 1
    i32.add
    local.set $1
    br $for-loop|0
   end
  end
  global.get $assembly/pretext-layout/activeLineEndGraphemeIndex
  local.get $4
  i32.eq
  i32.const 0
  global.get $assembly/pretext-layout/activeLineEndSegmentIndex
  local.get $0
  i32.eq
  i32.const 0
  global.get $assembly/pretext-layout/activeHasContent
  select
  select
  if
   local.get $0
   i32.const 1
   i32.add
   global.set $assembly/pretext-layout/activeLineEndSegmentIndex
   i32.const 0
   global.set $assembly/pretext-layout/activeLineEndGraphemeIndex
  end
  global.get $~lib/memory/__stack_pointer
  i32.const 8
  i32.add
  global.set $~lib/memory/__stack_pointer
 )
 (func $assembly/pretext-layout/updatePendingBreakForWholeSegment (param $0 i32) (param $1 f64)
  (local $2 f64)
  (local $3 i32)
  (local $4 i32)
  global.get $~lib/memory/__stack_pointer
  i32.const 12
  i32.sub
  global.set $~lib/memory/__stack_pointer
  global.get $~lib/memory/__stack_pointer
  i32.const 1700
  i32.lt_s
  if
   i32.const 34496
   i32.const 34544
   i32.const 1
   i32.const 1
   call $~lib/builtins/abort
   unreachable
  end
  global.get $~lib/memory/__stack_pointer
  i64.const 0
  i64.store
  global.get $~lib/memory/__stack_pointer
  i32.const 0
  i32.store offset=8
  global.get $~lib/memory/__stack_pointer
  global.get $assembly/pretext-layout/activeState
  local.tee $3
  i32.store
  global.get $~lib/memory/__stack_pointer
  local.get $3
  i32.store offset=8
  global.get $~lib/memory/__stack_pointer
  local.get $3
  i32.load offset=8
  local.tee $4
  i32.store offset=4
  local.get $4
  local.get $0
  call $~lib/typedarray/Int32Array#__uget
  local.tee $4
  i32.const 2
  i32.eq
  local.get $4
  i32.const 1
  i32.eq
  i32.or
  local.get $4
  i32.const 3
  i32.eq
  i32.or
  local.get $4
  i32.const 5
  i32.eq
  i32.or
  local.get $4
  i32.const 6
  i32.eq
  i32.or
  i32.eqz
  if
   global.get $~lib/memory/__stack_pointer
   i32.const 12
   i32.add
   global.set $~lib/memory/__stack_pointer
   return
  end
  local.get $4
  i32.const 3
  i32.eq
  if (result f64)
   f64.const 0
  else
   global.get $~lib/memory/__stack_pointer
   local.get $3
   i32.store offset=8
   global.get $~lib/memory/__stack_pointer
   local.get $3
   i32.load offset=4
   local.tee $3
   i32.store offset=4
   local.get $3
   local.get $0
   call $~lib/typedarray/Float64Array#__uget
  end
  local.set $2
  local.get $0
  i32.const 1
  i32.add
  global.set $assembly/pretext-layout/activePendingBreakSegmentIndex
  global.get $assembly/pretext-layout/activeLineW
  local.get $1
  f64.sub
  local.get $2
  f64.add
  global.set $assembly/pretext-layout/activePendingBreakFitWidth
  local.get $4
  global.set $assembly/pretext-layout/activePendingBreakKind
  global.get $~lib/memory/__stack_pointer
  i32.const 12
  i32.add
  global.set $~lib/memory/__stack_pointer
 )
 (func $assembly/pretext-layout/continueSoftHyphenBreakableSegment (param $0 i32) (result i32)
  (local $1 f64)
  (local $2 f64)
  (local $3 f64)
  (local $4 i32)
  (local $5 i32)
  (local $6 i32)
  (local $7 i32)
  (local $8 i32)
  global.get $~lib/memory/__stack_pointer
  i32.const 12
  i32.sub
  global.set $~lib/memory/__stack_pointer
  global.get $~lib/memory/__stack_pointer
  i32.const 1700
  i32.lt_s
  if
   i32.const 34496
   i32.const 34544
   i32.const 1
   i32.const 1
   call $~lib/builtins/abort
   unreachable
  end
  global.get $~lib/memory/__stack_pointer
  i64.const 0
  i64.store
  global.get $~lib/memory/__stack_pointer
  i32.const 0
  i32.store offset=8
  global.get $~lib/memory/__stack_pointer
  global.get $assembly/pretext-layout/activeState
  local.tee $4
  i32.store
  block $folding-inner1
   block $folding-inner0
    global.get $assembly/pretext-layout/activePendingBreakKind
    i32.const 6
    i32.ne
    br_if $folding-inner0
    local.get $0
    call $assembly/pretext-layout/getBreakableOffset
    i32.const 0
    i32.lt_s
    br_if $folding-inner0
    local.get $0
    call $assembly/pretext-layout/getBreakableLength
    local.set $6
    global.get $assembly/pretext-layout/activeLineW
    local.set $1
    global.get $~lib/memory/__stack_pointer
    local.get $4
    i32.store offset=4
    local.get $4
    i32.load8_u offset=56
    if (result i32)
     local.get $0
     call $assembly/pretext-layout/getBreakablePrefixOffset
     i32.const 0
     i32.ge_s
    else
     i32.const 0
    end
    if
     local.get $0
     call $assembly/pretext-layout/getBreakablePrefixOffset
     local.set $7
     loop $while-continue|0
      local.get $5
      local.get $6
      i32.lt_s
      if
       block $while-break|0
        global.get $~lib/memory/__stack_pointer
        local.get $4
        i32.store offset=8
        global.get $~lib/memory/__stack_pointer
        local.get $4
        i32.load offset=20
        local.tee $8
        i32.store offset=4
        global.get $assembly/pretext-layout/activeLineW
        local.get $8
        local.get $5
        local.get $7
        i32.add
        call $~lib/typedarray/Float64Array#__uget
        f64.add
        local.set $2
        local.get $5
        i32.const 1
        i32.add
        local.get $6
        i32.lt_s
        if (result f64)
         global.get $~lib/memory/__stack_pointer
         local.get $4
         i32.store offset=4
         local.get $2
         local.get $4
         f64.load offset=32
         f64.add
        else
         local.get $2
        end
        global.get $~lib/memory/__stack_pointer
        local.get $4
        i32.store offset=4
        global.get $assembly/pretext-layout/activeMaxWidth
        local.get $4
        f64.load offset=48
        f64.add
        f64.gt
        br_if $while-break|0
        local.get $2
        local.set $1
        local.get $5
        i32.const 1
        i32.add
        local.set $5
        br $while-continue|0
       end
      end
     end
    else
     local.get $0
     call $assembly/pretext-layout/getBreakableOffset
     local.set $7
     loop $while-continue|1
      local.get $5
      local.get $6
      i32.lt_s
      if
       block $while-break|1
        global.get $~lib/memory/__stack_pointer
        local.get $4
        i32.store offset=8
        global.get $~lib/memory/__stack_pointer
        local.get $4
        i32.load offset=16
        local.tee $8
        i32.store offset=4
        local.get $1
        local.get $8
        local.get $5
        local.get $7
        i32.add
        call $~lib/typedarray/Float64Array#__uget
        f64.add
        local.set $2
        local.get $5
        i32.const 1
        i32.add
        local.get $6
        i32.lt_s
        if (result f64)
         global.get $~lib/memory/__stack_pointer
         local.get $4
         i32.store offset=4
         local.get $2
         local.get $4
         f64.load offset=32
         f64.add
        else
         local.get $2
        end
        global.get $~lib/memory/__stack_pointer
        local.get $4
        i32.store offset=4
        global.get $assembly/pretext-layout/activeMaxWidth
        local.get $4
        f64.load offset=48
        f64.add
        f64.gt
        br_if $while-break|1
        local.get $2
        local.set $1
        local.get $5
        i32.const 1
        i32.add
        local.set $5
        br $while-continue|1
       end
      end
     end
    end
    local.get $5
    i32.eqz
    br_if $folding-inner0
    local.get $1
    global.set $assembly/pretext-layout/activeLineW
    local.get $0
    global.set $assembly/pretext-layout/activeLineEndSegmentIndex
    local.get $5
    global.set $assembly/pretext-layout/activeLineEndGraphemeIndex
    i32.const -1
    global.set $assembly/pretext-layout/activePendingBreakSegmentIndex
    f64.const 0
    global.set $assembly/pretext-layout/activePendingBreakFitWidth
    i32.const -1
    global.set $assembly/pretext-layout/activePendingBreakKind
    local.get $5
    local.get $6
    i32.eq
    if
     local.get $0
     i32.const 1
     i32.add
     global.set $assembly/pretext-layout/activeLineEndSegmentIndex
     i32.const 0
     global.set $assembly/pretext-layout/activeLineEndGraphemeIndex
     br $folding-inner1
    end
    global.get $assembly/pretext-layout/activeLineCount
    i32.const 1
    i32.add
    global.set $assembly/pretext-layout/activeLineCount
    f64.const 0
    global.set $assembly/pretext-layout/activeLineW
    i32.const 0
    global.set $assembly/pretext-layout/activeHasContent
    i32.const -1
    global.set $assembly/pretext-layout/activePendingBreakSegmentIndex
    f64.const 0
    global.set $assembly/pretext-layout/activePendingBreakFitWidth
    i32.const -1
    global.set $assembly/pretext-layout/activePendingBreakKind
    local.get $0
    local.get $5
    call $assembly/pretext-layout/appendBreakableSegmentFrom
    br $folding-inner1
   end
   global.get $~lib/memory/__stack_pointer
   i32.const 12
   i32.add
   global.set $~lib/memory/__stack_pointer
   i32.const 0
   return
  end
  global.get $~lib/memory/__stack_pointer
  i32.const 12
  i32.add
  global.set $~lib/memory/__stack_pointer
  i32.const 1
 )
 (func $assembly/pretext-layout/countPreparedLinesGeneral (param $0 i32) (param $1 f64) (result i32)
  (local $2 f64)
  (local $3 i64)
  (local $4 f64)
  (local $5 i32)
  (local $6 i32)
  (local $7 i64)
  (local $8 i32)
  (local $9 i32)
  (local $10 i32)
  (local $11 i64)
  (local $12 i32)
  (local $13 i32)
  (local $14 i32)
  (local $15 f64)
  (local $16 i64)
  (local $17 i64)
  (local $18 i64)
  (local $19 i32)
  global.get $~lib/memory/__stack_pointer
  i32.const 20
  i32.sub
  global.set $~lib/memory/__stack_pointer
  global.get $~lib/memory/__stack_pointer
  i32.const 1700
  i32.lt_s
  if
   i32.const 34496
   i32.const 34544
   i32.const 1
   i32.const 1
   call $~lib/builtins/abort
   unreachable
  end
  global.get $~lib/memory/__stack_pointer
  i32.const 0
  i32.const 20
  memory.fill
  global.get $~lib/memory/__stack_pointer
  local.get $0
  i32.store
  global.get $~lib/memory/__stack_pointer
  local.get $0
  i32.load
  local.tee $10
  i32.store offset=4
  global.get $~lib/memory/__stack_pointer
  local.get $0
  i32.store
  global.get $~lib/memory/__stack_pointer
  local.get $0
  i32.load offset=8
  local.tee $12
  i32.store offset=8
  global.get $~lib/memory/__stack_pointer
  local.get $0
  i32.store
  global.get $~lib/memory/__stack_pointer
  local.get $0
  i32.load offset=24
  local.tee $6
  i32.store offset=12
  global.get $~lib/memory/__stack_pointer
  local.get $10
  i32.store
  local.get $10
  call $~lib/typedarray/Float64Array#get:length
  if (result i32)
   global.get $~lib/memory/__stack_pointer
   local.get $6
   i32.store
   local.get $6
   call $~lib/typedarray/Int32Array#get:length
  else
   i32.const 0
  end
  i32.eqz
  if
   global.get $~lib/memory/__stack_pointer
   i32.const 20
   i32.add
   global.set $~lib/memory/__stack_pointer
   i32.const 0
   return
  end
  local.get $0
  global.set $assembly/pretext-layout/activeState
  local.get $1
  global.set $assembly/pretext-layout/activeMaxWidth
  i32.const 0
  global.set $assembly/pretext-layout/activeLineCount
  f64.const 0
  global.set $assembly/pretext-layout/activeLineW
  i32.const 0
  global.set $assembly/pretext-layout/activeHasContent
  i32.const 0
  global.set $assembly/pretext-layout/activeLineEndSegmentIndex
  i32.const 0
  global.set $assembly/pretext-layout/activeLineEndGraphemeIndex
  i32.const -1
  global.set $assembly/pretext-layout/activePendingBreakSegmentIndex
  f64.const 0
  global.set $assembly/pretext-layout/activePendingBreakFitWidth
  i32.const -1
  global.set $assembly/pretext-layout/activePendingBreakKind
  loop $for-loop|0
   global.get $~lib/memory/__stack_pointer
   local.get $6
   i32.store
   local.get $6
   call $~lib/typedarray/Int32Array#get:length
   local.get $9
   i32.gt_s
   if
    global.get $~lib/memory/__stack_pointer
    local.get $6
    i32.store
    local.get $6
    local.get $9
    call $~lib/typedarray/Int32Array#__uget
    local.set $5
    global.get $~lib/memory/__stack_pointer
    local.get $6
    i32.store
    local.get $6
    local.get $9
    i32.const 1
    i32.add
    call $~lib/typedarray/Int32Array#__uget
    local.set $13
    global.get $~lib/memory/__stack_pointer
    local.get $6
    i32.store
    local.get $6
    local.get $9
    i32.const 2
    i32.add
    call $~lib/typedarray/Int32Array#__uget
    local.set $14
    block $for-continue|0
     local.get $5
     local.get $13
     i32.eq
     if
      global.get $assembly/pretext-layout/activeLineCount
      i32.const 1
      i32.add
      global.set $assembly/pretext-layout/activeLineCount
      i32.const -1
      global.set $assembly/pretext-layout/activePendingBreakSegmentIndex
      f64.const 0
      global.set $assembly/pretext-layout/activePendingBreakFitWidth
      i32.const -1
      global.set $assembly/pretext-layout/activePendingBreakKind
      br $for-continue|0
     end
     i32.const 0
     global.set $assembly/pretext-layout/activeHasContent
     f64.const 0
     global.set $assembly/pretext-layout/activeLineW
     local.get $5
     global.set $assembly/pretext-layout/activeLineEndSegmentIndex
     i32.const 0
     global.set $assembly/pretext-layout/activeLineEndGraphemeIndex
     i32.const -1
     global.set $assembly/pretext-layout/activePendingBreakSegmentIndex
     f64.const 0
     global.set $assembly/pretext-layout/activePendingBreakFitWidth
     i32.const -1
     global.set $assembly/pretext-layout/activePendingBreakKind
     loop $while-continue|1
      local.get $5
      local.get $13
      i32.lt_s
      if
       global.get $~lib/memory/__stack_pointer
       local.get $12
       i32.store
       local.get $12
       local.get $5
       call $~lib/typedarray/Int32Array#__uget
       local.tee $8
       i32.const 3
       i32.eq
       if
        block $__inlined_func$assembly/pretext-layout/getTabAdvance$176
         global.get $~lib/memory/__stack_pointer
         local.get $0
         i32.store
         f64.const 0
         local.set $2
         local.get $0
         f64.load offset=40
         local.tee $4
         f64.const 0
         f64.le
         br_if $__inlined_func$assembly/pretext-layout/getTabAdvance$176
         block $__inlined_func$~lib/math/NativeMath.mod (result f64)
          global.get $assembly/pretext-layout/activeLineW
          local.tee $15
          local.get $15
          f64.trunc
          f64.sub
          local.get $15
          f64.copysign
          local.get $4
          local.tee $2
          f64.abs
          f64.const 1
          f64.eq
          br_if $__inlined_func$~lib/math/NativeMath.mod
          drop
          local.get $2
          i64.reinterpret_f64
          local.tee $16
          i64.const 52
          i64.shr_u
          i64.const 2047
          i64.and
          local.set $11
          local.get $16
          i64.const 1
          i64.shl
          local.tee $3
          i64.eqz
          local.get $15
          i64.reinterpret_f64
          local.tee $17
          i64.const 52
          i64.shr_u
          i64.const 2047
          i64.and
          local.tee $7
          i64.const 2047
          i64.eq
          i32.or
          local.get $2
          local.get $2
          f64.ne
          i32.or
          if
           local.get $15
           local.get $2
           f64.mul
           local.tee $4
           local.get $4
           f64.div
           br $__inlined_func$~lib/math/NativeMath.mod
          end
          local.get $17
          i64.const 1
          i64.shl
          local.tee $18
          local.get $3
          i64.le_u
          if
           local.get $15
           local.get $3
           local.get $18
           i64.ne
           f64.convert_i32_u
           f64.mul
           br $__inlined_func$~lib/math/NativeMath.mod
          end
          local.get $17
          i64.const 63
          i64.shr_u
          local.set $18
          local.get $7
          i64.eqz
          if (result i64)
           local.get $17
           i64.const 1
           local.get $7
           local.get $17
           i64.const 12
           i64.shl
           i64.clz
           i64.sub
           local.tee $7
           i64.sub
           i64.shl
          else
           local.get $17
           i64.const 4503599627370495
           i64.and
           i64.const 4503599627370496
           i64.or
          end
          local.set $3
          local.get $11
          i64.eqz
          if (result i64)
           local.get $16
           i64.const 1
           local.get $11
           local.get $16
           i64.const 12
           i64.shl
           i64.clz
           i64.sub
           local.tee $11
           i64.sub
           i64.shl
          else
           local.get $16
           i64.const 4503599627370495
           i64.and
           i64.const 4503599627370496
           i64.or
          end
          local.set $16
          loop $while-continue|0
           local.get $7
           local.get $11
           i64.gt_s
           if
            local.get $3
            local.get $16
            i64.ge_u
            if (result i64)
             local.get $15
             f64.const 0
             f64.mul
             local.get $3
             local.get $16
             i64.eq
             br_if $__inlined_func$~lib/math/NativeMath.mod
             drop
             local.get $3
             local.get $16
             i64.sub
            else
             local.get $3
            end
            i64.const 1
            i64.shl
            local.set $3
            local.get $7
            i64.const 1
            i64.sub
            local.set $7
            br $while-continue|0
           end
          end
          local.get $3
          local.get $16
          i64.ge_u
          if
           local.get $15
           f64.const 0
           f64.mul
           local.get $3
           local.get $16
           i64.eq
           br_if $__inlined_func$~lib/math/NativeMath.mod
           drop
           local.get $3
           local.get $16
           i64.sub
           local.set $3
          end
          local.get $7
          local.get $3
          i64.const 11
          i64.shl
          i64.clz
          local.tee $7
          i64.sub
          local.set $11
          local.get $3
          local.get $7
          i64.shl
          local.set $3
          local.get $11
          i64.const 0
          i64.gt_s
          if (result i64)
           local.get $3
           i64.const 4503599627370496
           i64.sub
           local.get $11
           i64.const 52
           i64.shl
           i64.or
          else
           local.get $3
           i64.const 1
           local.get $11
           i64.sub
           i64.shr_u
          end
          local.get $18
          i64.const 63
          i64.shl
          i64.or
          f64.reinterpret_i64
         end
         local.tee $4
         f64.abs
         f64.const 1e-06
         f64.le
         br_if $__inlined_func$assembly/pretext-layout/getTabAdvance$176
         local.get $2
         local.get $4
         f64.sub
         local.set $2
        end
       else
        global.get $~lib/memory/__stack_pointer
        local.get $10
        i32.store
        local.get $10
        local.get $5
        call $~lib/typedarray/Float64Array#__uget
        local.set $2
       end
       local.get $8
       i32.const 6
       i32.eq
       if
        global.get $assembly/pretext-layout/activeHasContent
        if
         local.get $5
         i32.const 1
         i32.add
         local.tee $19
         global.set $assembly/pretext-layout/activeLineEndSegmentIndex
         i32.const 0
         global.set $assembly/pretext-layout/activeLineEndGraphemeIndex
         local.get $19
         global.set $assembly/pretext-layout/activePendingBreakSegmentIndex
         global.get $~lib/memory/__stack_pointer
         local.get $0
         i32.store
         global.get $assembly/pretext-layout/activeLineW
         local.get $0
         f64.load offset=32
         f64.add
         global.set $assembly/pretext-layout/activePendingBreakFitWidth
         local.get $8
         global.set $assembly/pretext-layout/activePendingBreakKind
        end
        local.get $5
        i32.const 1
        i32.add
        local.set $5
        br $while-continue|1
       end
       global.get $assembly/pretext-layout/activeHasContent
       i32.eqz
       if
        local.get $1
        local.get $2
        f64.lt
        if (result i32)
         local.get $5
         call $assembly/pretext-layout/getBreakableOffset
         i32.const 0
         i32.ge_s
        else
         i32.const 0
        end
        if
         local.get $5
         i32.const 0
         call $assembly/pretext-layout/appendBreakableSegmentFrom
        else
         i32.const 1
         global.set $assembly/pretext-layout/activeHasContent
         local.get $5
         i32.const 1
         i32.add
         global.set $assembly/pretext-layout/activeLineEndSegmentIndex
         i32.const 0
         global.set $assembly/pretext-layout/activeLineEndGraphemeIndex
         local.get $2
         global.set $assembly/pretext-layout/activeLineW
        end
        local.get $5
        local.get $2
        call $assembly/pretext-layout/updatePendingBreakForWholeSegment
        local.get $5
        i32.const 1
        i32.add
        local.set $5
        br $while-continue|1
       end
       global.get $~lib/memory/__stack_pointer
       local.get $0
       i32.store
       local.get $1
       local.get $0
       f64.load offset=48
       f64.add
       global.get $assembly/pretext-layout/activeLineW
       local.get $2
       f64.add
       f64.lt
       if
        global.get $assembly/pretext-layout/activeLineW
        local.get $8
        i32.const 3
        i32.eq
        if (result f64)
         f64.const 0
        else
         global.get $~lib/memory/__stack_pointer
         local.get $0
         i32.store offset=16
         global.get $~lib/memory/__stack_pointer
         local.get $0
         i32.load offset=4
         local.tee $19
         i32.store
         local.get $19
         local.get $5
         call $~lib/typedarray/Float64Array#__uget
        end
        f64.add
        local.set $4
        global.get $assembly/pretext-layout/activePendingBreakKind
        i32.const 6
        i32.eq
        if (result i32)
         global.get $~lib/memory/__stack_pointer
         local.get $0
         i32.store
         local.get $0
         i32.load8_u offset=57
        else
         i32.const 0
        end
        if (result i32)
         global.get $~lib/memory/__stack_pointer
         local.get $0
         i32.store
         global.get $assembly/pretext-layout/activePendingBreakFitWidth
         local.get $1
         local.get $0
         f64.load offset=48
         f64.add
         f64.le
        else
         i32.const 0
        end
        if
         global.get $assembly/pretext-layout/activeLineCount
         i32.const 1
         i32.add
         global.set $assembly/pretext-layout/activeLineCount
         f64.const 0
         global.set $assembly/pretext-layout/activeLineW
         i32.const 0
         global.set $assembly/pretext-layout/activeHasContent
         i32.const -1
         global.set $assembly/pretext-layout/activePendingBreakSegmentIndex
         f64.const 0
         global.set $assembly/pretext-layout/activePendingBreakFitWidth
         i32.const -1
         global.set $assembly/pretext-layout/activePendingBreakKind
         br $while-continue|1
        end
        global.get $assembly/pretext-layout/activePendingBreakKind
        i32.const 6
        i32.eq
        if (result i32)
         local.get $5
         call $assembly/pretext-layout/continueSoftHyphenBreakableSegment
        else
         i32.const 0
        end
        if
         local.get $5
         i32.const 1
         i32.add
         local.set $5
         br $while-continue|1
        end
        local.get $8
        i32.const 2
        i32.eq
        local.get $8
        i32.const 1
        i32.eq
        i32.or
        local.get $8
        i32.const 3
        i32.eq
        i32.or
        local.get $8
        i32.const 5
        i32.eq
        i32.or
        local.get $8
        i32.const 6
        i32.eq
        i32.or
        if (result i32)
         global.get $~lib/memory/__stack_pointer
         local.get $0
         i32.store
         local.get $4
         local.get $1
         local.get $0
         f64.load offset=48
         f64.add
         f64.le
        else
         i32.const 0
        end
        if
         block $__inlined_func$assembly/pretext-layout/appendWholeSegment$244
          global.get $assembly/pretext-layout/activeHasContent
          i32.eqz
          if
           i32.const 1
           global.set $assembly/pretext-layout/activeHasContent
           local.get $5
           i32.const 1
           i32.add
           global.set $assembly/pretext-layout/activeLineEndSegmentIndex
           i32.const 0
           global.set $assembly/pretext-layout/activeLineEndGraphemeIndex
           local.get $2
           global.set $assembly/pretext-layout/activeLineW
           br $__inlined_func$assembly/pretext-layout/appendWholeSegment$244
          end
          global.get $assembly/pretext-layout/activeLineW
          local.get $2
          f64.add
          global.set $assembly/pretext-layout/activeLineW
          local.get $5
          i32.const 1
          i32.add
          global.set $assembly/pretext-layout/activeLineEndSegmentIndex
          i32.const 0
          global.set $assembly/pretext-layout/activeLineEndGraphemeIndex
         end
         global.get $assembly/pretext-layout/activeLineCount
         i32.const 1
         i32.add
         global.set $assembly/pretext-layout/activeLineCount
         f64.const 0
         global.set $assembly/pretext-layout/activeLineW
         i32.const 0
         global.set $assembly/pretext-layout/activeHasContent
         i32.const -1
         global.set $assembly/pretext-layout/activePendingBreakSegmentIndex
         f64.const 0
         global.set $assembly/pretext-layout/activePendingBreakFitWidth
         i32.const -1
         global.set $assembly/pretext-layout/activePendingBreakKind
         local.get $5
         i32.const 1
         i32.add
         local.set $5
         br $while-continue|1
        end
        global.get $assembly/pretext-layout/activePendingBreakSegmentIndex
        i32.const 0
        i32.ge_s
        if (result i32)
         global.get $~lib/memory/__stack_pointer
         local.get $0
         i32.store
         global.get $assembly/pretext-layout/activePendingBreakFitWidth
         local.get $1
         local.get $0
         f64.load offset=48
         f64.add
         f64.le
        else
         i32.const 0
        end
        if
         global.get $assembly/pretext-layout/activeLineCount
         i32.const 1
         i32.add
         global.set $assembly/pretext-layout/activeLineCount
         f64.const 0
         global.set $assembly/pretext-layout/activeLineW
         i32.const 0
         global.set $assembly/pretext-layout/activeHasContent
         i32.const -1
         global.set $assembly/pretext-layout/activePendingBreakSegmentIndex
         f64.const 0
         global.set $assembly/pretext-layout/activePendingBreakFitWidth
         i32.const -1
         global.set $assembly/pretext-layout/activePendingBreakKind
         br $while-continue|1
        end
        local.get $1
        local.get $2
        f64.lt
        if (result i32)
         local.get $5
         call $assembly/pretext-layout/getBreakableOffset
         i32.const 0
         i32.ge_s
        else
         i32.const 0
        end
        if
         global.get $assembly/pretext-layout/activeLineCount
         i32.const 1
         i32.add
         global.set $assembly/pretext-layout/activeLineCount
         f64.const 0
         global.set $assembly/pretext-layout/activeLineW
         i32.const 0
         global.set $assembly/pretext-layout/activeHasContent
         i32.const -1
         global.set $assembly/pretext-layout/activePendingBreakSegmentIndex
         f64.const 0
         global.set $assembly/pretext-layout/activePendingBreakFitWidth
         i32.const -1
         global.set $assembly/pretext-layout/activePendingBreakKind
         local.get $5
         i32.const 0
         call $assembly/pretext-layout/appendBreakableSegmentFrom
         local.get $5
         i32.const 1
         i32.add
         local.set $5
         br $while-continue|1
        end
        global.get $assembly/pretext-layout/activeLineCount
        i32.const 1
        i32.add
        global.set $assembly/pretext-layout/activeLineCount
        f64.const 0
        global.set $assembly/pretext-layout/activeLineW
        i32.const 0
        global.set $assembly/pretext-layout/activeHasContent
        i32.const -1
        global.set $assembly/pretext-layout/activePendingBreakSegmentIndex
        f64.const 0
        global.set $assembly/pretext-layout/activePendingBreakFitWidth
        i32.const -1
        global.set $assembly/pretext-layout/activePendingBreakKind
        br $while-continue|1
       end
       block $__inlined_func$assembly/pretext-layout/appendWholeSegment$249
        global.get $assembly/pretext-layout/activeHasContent
        i32.eqz
        if
         i32.const 1
         global.set $assembly/pretext-layout/activeHasContent
         local.get $5
         i32.const 1
         i32.add
         global.set $assembly/pretext-layout/activeLineEndSegmentIndex
         i32.const 0
         global.set $assembly/pretext-layout/activeLineEndGraphemeIndex
         local.get $2
         global.set $assembly/pretext-layout/activeLineW
         br $__inlined_func$assembly/pretext-layout/appendWholeSegment$249
        end
        global.get $assembly/pretext-layout/activeLineW
        local.get $2
        f64.add
        global.set $assembly/pretext-layout/activeLineW
        local.get $5
        i32.const 1
        i32.add
        global.set $assembly/pretext-layout/activeLineEndSegmentIndex
        i32.const 0
        global.set $assembly/pretext-layout/activeLineEndGraphemeIndex
       end
       local.get $5
       local.get $2
       call $assembly/pretext-layout/updatePendingBreakForWholeSegment
       local.get $5
       i32.const 1
       i32.add
       local.set $5
       br $while-continue|1
      end
     end
     global.get $assembly/pretext-layout/activeHasContent
     if
      global.get $assembly/pretext-layout/activeLineCount
      i32.const 1
      i32.add
      global.set $assembly/pretext-layout/activeLineCount
      i32.const -1
      global.set $assembly/pretext-layout/activePendingBreakSegmentIndex
      f64.const 0
      global.set $assembly/pretext-layout/activePendingBreakFitWidth
      i32.const -1
      global.set $assembly/pretext-layout/activePendingBreakKind
     end
     global.get $assembly/pretext-layout/activePendingBreakSegmentIndex
     local.get $14
     i32.eq
     if
      local.get $14
      global.set $assembly/pretext-layout/activeLineEndSegmentIndex
      i32.const 0
      global.set $assembly/pretext-layout/activeLineEndGraphemeIndex
     end
    end
    local.get $9
    i32.const 3
    i32.add
    local.set $9
    br $for-loop|0
   end
  end
  global.get $~lib/memory/__stack_pointer
  i32.const 20
  i32.add
  global.set $~lib/memory/__stack_pointer
  global.get $assembly/pretext-layout/activeLineCount
 )
 (func $assembly/pretext-layout/countPreparedLines (param $0 i32) (param $1 f64) (result i32)
  (local $2 i32)
  (local $3 i32)
  global.get $~lib/memory/__stack_pointer
  i32.const 8
  i32.sub
  global.set $~lib/memory/__stack_pointer
  block $folding-inner0
   global.get $~lib/memory/__stack_pointer
   i32.const 1700
   i32.lt_s
   br_if $folding-inner0
   global.get $~lib/memory/__stack_pointer
   i64.const 0
   i64.store
   global.get $~lib/memory/__stack_pointer
   global.get $~lib/memory/__stack_pointer
   global.get $assembly/pretext-layout/preparedStates
   local.tee $2
   i32.store
   global.get $~lib/memory/__stack_pointer
   i32.const 4
   i32.sub
   global.set $~lib/memory/__stack_pointer
   global.get $~lib/memory/__stack_pointer
   i32.const 1700
   i32.lt_s
   br_if $folding-inner0
   global.get $~lib/memory/__stack_pointer
   i32.const 0
   i32.store
   global.get $~lib/memory/__stack_pointer
   local.get $2
   i32.store
   local.get $2
   i32.load offset=4
   local.get $0
   i32.const 2
   i32.shl
   i32.add
   i32.load
   local.set $0
   global.get $~lib/memory/__stack_pointer
   i32.const 4
   i32.add
   global.set $~lib/memory/__stack_pointer
   local.get $0
   i32.store offset=4
   local.get $0
   global.set $assembly/pretext-layout/activeState
   global.get $~lib/memory/__stack_pointer
   local.get $0
   i32.store
   local.get $0
   i32.load8_u offset=28
   if (result i32)
    global.get $~lib/memory/__stack_pointer
    local.get $0
    i32.store
    local.get $0
    local.get $1
    call $assembly/pretext-layout/countPreparedLinesSimple
   else
    global.get $~lib/memory/__stack_pointer
    local.get $0
    i32.store
    local.get $0
    local.get $1
    call $assembly/pretext-layout/countPreparedLinesGeneral
   end
   global.get $~lib/memory/__stack_pointer
   i32.const 8
   i32.add
   global.set $~lib/memory/__stack_pointer
   return
  end
  i32.const 34496
  i32.const 34544
  i32.const 1
  i32.const 1
  call $~lib/builtins/abort
  unreachable
 )
 (func $assembly/pretext-layout/getPreparedStateCount (result i32)
  (local $0 i32)
  global.get $~lib/memory/__stack_pointer
  i32.const 4
  i32.sub
  global.set $~lib/memory/__stack_pointer
  global.get $~lib/memory/__stack_pointer
  i32.const 1700
  i32.lt_s
  if
   i32.const 34496
   i32.const 34544
   i32.const 1
   i32.const 1
   call $~lib/builtins/abort
   unreachable
  end
  global.get $~lib/memory/__stack_pointer
  i32.const 0
  i32.store
  global.get $~lib/memory/__stack_pointer
  global.get $assembly/pretext-layout/preparedStates
  local.tee $0
  i32.store
  local.get $0
  call $~lib/array/Array<assembly/pretext-layout/PreparedState>#get:length
  global.get $~lib/memory/__stack_pointer
  i32.const 4
  i32.add
  global.set $~lib/memory/__stack_pointer
 )
 (func $export:assembly/pretext-layout/createPreparedState (param $0 i32) (param $1 i32) (param $2 i32) (param $3 i32) (param $4 i32) (param $5 i32) (param $6 i32) (param $7 i32) (param $8 f64) (param $9 f64) (param $10 f64) (param $11 i32) (param $12 i32) (result i32)
  global.get $~lib/memory/__stack_pointer
  i32.const 28
  i32.sub
  global.set $~lib/memory/__stack_pointer
  global.get $~lib/memory/__stack_pointer
  i32.const 1700
  i32.lt_s
  if
   i32.const 34496
   i32.const 34544
   i32.const 1
   i32.const 1
   call $~lib/builtins/abort
   unreachable
  end
  global.get $~lib/memory/__stack_pointer
  local.get $0
  i32.store
  global.get $~lib/memory/__stack_pointer
  local.get $1
  i32.store offset=4
  global.get $~lib/memory/__stack_pointer
  local.get $2
  i32.store offset=8
  global.get $~lib/memory/__stack_pointer
  local.get $3
  i32.store offset=12
  global.get $~lib/memory/__stack_pointer
  local.get $4
  i32.store offset=16
  global.get $~lib/memory/__stack_pointer
  local.get $5
  i32.store offset=20
  global.get $~lib/memory/__stack_pointer
  local.get $6
  i32.store offset=24
  local.get $0
  local.get $1
  local.get $2
  local.get $3
  local.get $4
  local.get $5
  local.get $6
  local.get $7
  local.get $8
  local.get $9
  local.get $10
  local.get $11
  local.get $12
  call $assembly/pretext-layout/createPreparedState
  global.get $~lib/memory/__stack_pointer
  i32.const 28
  i32.add
  global.set $~lib/memory/__stack_pointer
 )
 (func $export:assembly/pretext-layout/countPreparedLinesBatch (param $0 i32) (param $1 i32) (param $2 i32) (result i32)
  (local $3 i32)
  (local $4 i32)
  (local $5 i32)
  (local $6 i32)
  (local $7 f64)
  global.get $~lib/memory/__stack_pointer
  i32.const 8
  i32.sub
  global.set $~lib/memory/__stack_pointer
  block $folding-inner0
   global.get $~lib/memory/__stack_pointer
   i32.const 1700
   i32.lt_s
   br_if $folding-inner0
   global.get $~lib/memory/__stack_pointer
   local.get $0
   i32.store
   global.get $~lib/memory/__stack_pointer
   local.get $1
   i32.store offset=4
   global.get $~lib/memory/__stack_pointer
   i32.const 4
   i32.sub
   global.set $~lib/memory/__stack_pointer
   global.get $~lib/memory/__stack_pointer
   i32.const 1700
   i32.lt_s
   br_if $folding-inner0
   global.get $~lib/memory/__stack_pointer
   i32.const 0
   i32.store
   loop $for-loop|0
    local.get $2
    local.get $5
    i32.gt_s
    if
     i32.const 0
     local.set $3
     loop $for-loop|1
      global.get $~lib/memory/__stack_pointer
      local.get $1
      i32.store
      local.get $1
      call $~lib/typedarray/Float64Array#get:length
      local.get $3
      i32.gt_s
      if
       global.get $~lib/memory/__stack_pointer
       local.get $1
       i32.store
       local.get $1
       local.get $3
       call $~lib/typedarray/Float64Array#__uget
       local.set $7
       i32.const 0
       local.set $4
       loop $for-loop|2
        global.get $~lib/memory/__stack_pointer
        local.get $0
        i32.store
        local.get $0
        call $~lib/typedarray/Int32Array#get:length
        local.get $4
        i32.gt_s
        if
         global.get $~lib/memory/__stack_pointer
         local.get $0
         i32.store
         local.get $0
         local.get $4
         call $~lib/typedarray/Int32Array#__uget
         local.get $7
         call $assembly/pretext-layout/countPreparedLines
         local.get $6
         i32.add
         local.set $6
         local.get $4
         i32.const 1
         i32.add
         local.set $4
         br $for-loop|2
        end
       end
       local.get $3
       i32.const 1
       i32.add
       local.set $3
       br $for-loop|1
      end
     end
     local.get $5
     i32.const 1
     i32.add
     local.set $5
     br $for-loop|0
    end
   end
   global.get $~lib/memory/__stack_pointer
   i32.const 4
   i32.add
   global.set $~lib/memory/__stack_pointer
   global.get $~lib/memory/__stack_pointer
   i32.const 8
   i32.add
   global.set $~lib/memory/__stack_pointer
   local.get $6
   return
  end
  i32.const 34496
  i32.const 34544
  i32.const 1
  i32.const 1
  call $~lib/builtins/abort
  unreachable
 )
)
